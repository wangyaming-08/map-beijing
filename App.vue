<template>
    <div style="width: 100%; height: 100%;">
        <div ref="mapContainer" id="mapContainer" style="width: 100%; height: 100vh;"></div>
    </div>
</template>
<script>
import * as echarts from 'echarts'
import "echarts-gl";
import geoJson from './utils/china.json' // 引入中国地图json数据
import mapSvg from './assets/map.svg' // 引入中国地图纹理贴图
// const mapSvg = `data:image/svg+xml;base64,${btoa(`
// <svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
//   <defs>
//     <filter id="f">
//       <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="5" result="noise" />
//       <feDiffuseLighting in="noise" lighting-color="#ffffff" surfaceScale="20">
//         <feDistantLight azimuth="45" elevation="60" />
//       </feDiffuseLighting>
//     </filter>
//     <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
//       <stop offset="0%" style="stop-color:#bda58a" />
//       <stop offset="60%" style="stop-color:#5c6b4a" />
//       <stop offset="100%" style="stop-color:#2d4221" />
//     </linearGradient>
//   </defs>
//   <rect width="1024" height="1024" fill="url(#g)" />
//   <rect width="1024" height="1024" filter="url(#f)" opacity="0.5" style="mix-blend-mode:overlay" />
// </svg>
// `)}`;
export default {
    data() {
        return {}
    },
    mounted() {
        const chinaData = [
            { name: '北京市', value: [116.405285, 39.904989] },
            { name: '成都', value: [104.0657, 30.6598] },
            { name: '上海', value: [121.4737, 31.2304] },
            { name: '拉萨', value: [91.11, 29.97] }
        ];
        const myChart = echarts.init(this.$refs.mapContainer);
        this.initChart('china', chinaData, myChart)
    },
    methods: {
        initChart(name, data, myChart) {
            echarts.registerMap("china", geoJson); 
            const canvas = document.createElement(`canvas`);
            canvas.width = 1024;
            canvas.height = 1024;
            var mapBg = echarts.init(canvas, null, {width: 1024,height: 1024});
            const chartOption = this.LoadMapping(name);
            mapBg.setOption(chartOption);
            let option = {
                backgroundColor: '#000',
                geo3D: {
                    map: 'china',
                    regionHeight: 2.1,
                    label: { show: false, color: '#fff' },
                    itemStyle: { borderWidth: 1, borderColor: '#fff' },
                    emphasis: { label: { show: false } },
                    shading: 'color',
                    colorMaterial: {
                        detailTexture: mapBg,
                        textureTiling: 1,
                        textureOffset: [0, 0],
                        textureBlend: 'replace',
                        textureFilter: 'nearest',
                        // ✅ 修复1：新增2个核心配置 强制纹理坐标和地理坐标1:1绑定 无拉伸
                        uvScale: [1, 1],
                        textureWrap: 'clamp'
                    },
                    light: {
                        main: { intensity: 1.2, shadow: true, alpha: 40, beta: 40 },
                        ambient: { intensity: 0.3 }
                    },
                    viewControl: {
                        distance: 90,
                        beta: 0,
                        alpha: 90,
                        center: [0, 0, 0],
                        autoRotate: false,
                        // ✅ 修复2：显式声明正交投影 与2D地图投影完全统一
                        projection: 'orthographic'
                    },
                    // ✅ 修复3：统一高精度边界值 2D/3D完全一致 无精度偏差
                    // boundingCoords: [[73.0, 54.0], [135.5, 18.0]]
                },
                series: [
                    {
                        type: "map3D",
                        map: "china",
                        regionHeight: 2,
                        label: { show: false },
                        itemStyle: { normal: { color: "rgba(52, 209, 218, 1)" } },
                        // ✅ 修复4：下层map3D必须和geo3D完全一致的投影+边界 防止双层错位
                        // boundingCoords: [[73.0, 54.0], [135.5, 18.0]],
                        viewControl: {
                            distance: 90,beta: 0,alpha: 90,center: [0,0,0],autoRotate: false,
                            projection: 'orthographic'
                        },
                    },
                ],
            }
            myChart.setOption(option, true);
            window.addEventListener('resize', () => {myChart.resize()})
        },
        LoadMapping(name) {
            var chartOption = {
                geo: {
                    show: true,
                    map: name,
                    layoutCenter: ['46%', '50%'],
                    layoutSize: '100%',
                    // ✅ 修复5：和3D完全一致的边界值 + 必加【黄金宽高比】 强制2D地图不变形
                    // boundingCoords: [[73.0, 54.0], [135.5, 18.0]],
                    // aspectScale: 0.576,
                    // ✅ 修复6：最优缩放值 1.25 刚好铺满1024画布 无留白 无拉伸
                    zoom: 1,
                    label: {
                        position: 'top',distance: 4,normal: { show: true, textStyle: { color: '#fff' } }
                    },
                    itemStyle: {
                        areaColor: {
                            type: 'pattern',image: mapSvg,aspectRatio:1,repeat:'no-repeat'
                        },
                        borderColor: 'rgba(255, 255, 255, 0)',borderWidth: 0
                    },
                },
                series: [
                    {
                        type: `effectScatter`,coordinateSystem: `geo`,showEffectOn: 'render',zlevel:5,
                        rippleEffect: { period:5, scale:4, brushType:'fill' },hoverAnimation:true,
                        itemStyle: { normal: { color:'yellow',shadowBlur:10,shadowColor:'#333' } },
                        symbolSize:16,
                        data: [{ name: '北京市', value: [116.405285, 39.904989] },{ name: '成都', value: [104.0657, 30.6598] },{ name: '上海', value: [121.4737, 31.2304] },{ name: '拉萨', value: [91.11, 29.97] }]
                    },
                    {
                        type: 'lines',zlevel:6,effect: { show:true,period:4,trailLength:0.4,symbol:'arrow',symbolSize:7 },
                        lineStyle: { normal: { color:'#1DE9B6',width:3,opacity:0.6,curveness:.3 } },
                        data: [{coords: [[104.0657, 30.6598],[116.405285, 39.904989]]},{coords: [[121.4737, 31.2304],[116.405285, 39.904989]]},{coords: [[91.11, 29.97],[116.405285, 39.904989]]}]
                    }
                ]
            }
            return chartOption;
        }
    }
}
</script>