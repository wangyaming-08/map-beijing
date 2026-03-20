const fs = require('fs');
const turf = require('@turf/turf');

// 读取GeoJSON文件
const geojson = JSON.parse(fs.readFileSync('./jingjinji.json', 'utf8'));

// 收集所有多边形
const polygons = [];
geojson.features.forEach(feature => {
    const geom = feature.geometry;
    if (geom.type === 'Polygon') {
        polygons.push(turf.polygon(geom.coordinates));
    } else if (geom.type === 'MultiPolygon') {
        // 将MultiPolygon拆分为多个Polygon，或者直接添加为MultiPolygon
        geom.coordinates.forEach(coords => {
            polygons.push(turf.polygon(coords));
        });
    }
});

// 如果只有一个多边形，直接用它
let merged = polygons[0];
for (let i = 1; i < polygons.length; i++) {
    try {
        merged = turf.union(merged, polygons[i]);
    } catch (e) {
        console.error('合并失败，跳过：', e);
    }
}

// 如果合并后是MultiPolygon，取最大的多边形（按面积）作为外部轮廓
let externalPolygon;
if (merged.geometry.type === 'MultiPolygon') {
    let maxArea = 0;
    merged.geometry.coordinates.forEach(coords => {
        const poly = turf.polygon(coords);
        const area = turf.area(poly);
        if (area > maxArea) {
            maxArea = area;
            externalPolygon = poly;
        }
    });
} else {
    externalPolygon = merged;
}

// 提取外部环坐标
const exteriorCoords = externalPolygon.geometry.coordinates[0]; // 第一个环是外部环

// 创建输出GeoJSON
const outputGeoJSON = {
    type: 'Feature',
    geometry: {
        type: 'Polygon',
        coordinates: [exteriorCoords] // 注意是坐标数组
    },
    properties: { name: '京津冀外部轮廓' }
};

// 写入文件
fs.writeFileSync('jingjinjiBoundary.json', JSON.stringify(outputGeoJSON, null, 2));

console.log('外部轮廓已保存到 jingjinjiBoundary.json');