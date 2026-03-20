<template>
  <div
    ref="chartRef"
    style="width: 100vw; height: 100vh; background-color: #000"
  ></div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import * as echarts from "echarts";
import "echarts-gl"; 
import bjJson from "./utils/beijing.json"; 
import * as turf from "@turf/turf";

const chartRef = ref(null);

// --- 模拟数据生成函数 (正式开发时请替换为后端接口数据) ---
function generateMockDataWithImage(count, center, range, typeName, colorStr) {
  const data = [];
  for (let i = 0; i < count; i++) {
    // 使用 picsum 生成随机占位图用于演示。
    // 在实际项目中，这里应该是你实际的图片路径，例如: require('@/assets/images/lab-1.jpg') 或 CDN 地址
    // 使用不同的 ID 确保图片不一样
    const imgId = (typeName === '黄色' ? 100 : 200) + i;
    const mockImgUrl = `https://picsum.photos/id/${imgId}/240/160`;

    data.push({
      name: `${typeName}园区-${i + 1}号`,
      value: [
        center[0] + (Math.random() - 0.5) * range,
        center[1] + (Math.random() - 0.5) * range,
        10 // 高度
      ],
      // --- [核心] 在数据项中携带自定义数据 ---
      customData: {
        imgUrl: mockImgUrl,
        description: `这是关于${typeName}园区-${i + 1}号的重点实验室详细介绍，正在进行高新技术研发。`,
        themeColor: colorStr // 将主题色也存入，方便 tooltip 使用
      }
    });
  }
  return data;
}
// 生成两组数据：黄色组和紫色组
const yellowData = generateMockDataWithImage(10, [116.40, 39.90], 0.4, '黄色', '#ffdb5c');
const purpleData = generateMockDataWithImage(8, [116.50, 39.80], 0.5, '紫色', '#bd00fc');

onMounted(async () => {
  const myChart = echarts.init(chartRef.value);

  // 1. 注册地图（保持原样，用于渲染 geo3D 的区块）
  echarts.registerMap("beijing", bjJson);

  // 2. 使用 Turf.js 合并所有区要素，提取“大外围”边界
  const lineData = [];
  const lineDataBottom = [];
  try {
    // 将所有 feature 合并成一个大的 Geometry
    let unionPoly = bjJson.features[0];
    for (let i = 1; i < bjJson.features.length; i++) {
      unionPoly = turf.union(turf.featureCollection([unionPoly, bjJson.features[i]]));
    }

    if (unionPoly) {
      const { coordinates, type } = unionPoly.geometry;
      
      // 处理合并后的数据结构（可能是 Polygon 或 MultiPolygon）
      if (type === "Polygon") {
        coordinates.forEach((polyline) => {
          lineData.push({
            coords: polyline.map(p => [p[0], p[1], 5]) // 高度
          });
          lineDataBottom.push({
            coords: polyline.map(p => [p[0], p[1], -4]) // 底部高度 0
          })
        });
      } else if (type === "MultiPolygon") {
        coordinates.forEach((polygon) => {
          polygon.forEach((polyline) => {
            lineData.push({
              coords: polyline.map(p => [p[0], p[1], 5])
            });
            lineDataBottom.push({
              coords: polyline.map(p => [p[0], p[1], -4])
            });
          });
        });
      }
    }
  } catch (e) {
    console.error("Turf 合并失败，请检查 GeoJSON 格式", e);
  }

  const option = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: 'item', // 触发类型：数据项图形触发
      show: true,
      confine: true,   // 将 tooltip 限制在图表区域内
      padding: 0,      // 清除默认内边距，以便完全自定义 HTML样式
      borderWidth: 0,  // 清除默认边框
      backgroundColor: 'transparent', // 背景透明，使用自定义 HTML 的背景
      // [核心] 自定义格式化函数
      formatter: function (params) {
        // params 包含了当前悬停数据项的所有信息
        // 我们只针对特定的系列名称显示自定义图片 tooltip
        if (params.seriesName === 'YellowPoints' || params.seriesName === 'PurplePoints') {
          // 防御性编程：确保 customData 存在
          if (!params.data || !params.data.customData) {
              return params.name;
          }
          
          const { imgUrl, description, themeColor } = params.data.customData;

          // 返回自定义的 HTML 字符串
          // 这里使用了内联样式来构建一个卡片式的 tooltip
          return `
            <div style="
              background: rgba(20, 20, 35, 0.85); 
              backdrop-filter: blur(6px);
              border: 1px solid ${themeColor};
              border-radius: 8px; 
              padding: 12px; 
              color: #fff; 
              box-shadow: 0 4px 12px rgba(0,0,0,0.5);
              width: 260px;
              font-family: 'Microsoft YaHei', sans-serif;
            ">
              <h4 style="margin: 0 0 10px 0; color: ${themeColor}; font-size: 16px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 8px;">
                ${params.name}
              </h4>
              <div style="width: 100%; height: 150px; background: #333; border-radius: 4px; overflow: hidden; display: flex; align-items: center; justify-content: center;">
                <img src="${imgUrl}" alt="${params.name}" style="width: 100%; height: 100%; object-fit: cover; display: block;">
              </div>
              <p style="margin: 10px 0 0 0; font-size: 12px; line-height: 1.5; color: #ccc;">
                ${description}
              </p>
            </div>
          `;
        }

        // 对于其他数据项（比如那个单独的"警告点"），返回默认的简单格式
        return `${params.marker} ${params.name}`;
      }
    },
    geo3D: {
      map: "beijing",
      roam: true,
      regionHeight: 6,
      shading: "lambert",
      temporalSuperSampling: { enable: true },
      itemStyle: {
        color: "#006de0",
        opacity: 1,
        borderWidth: 0.8,
        borderColor: "#3fdaff",
      },
      label: { show: false },
      emphasis: {
        label: { show: true, textStyle: { color: "#fff" } },
        itemStyle: { color: "#01aca3" },
      },
      light: {
        main: {
          intensity: 1.5,
          shadow: true,
          shadowQuality: 'ultra',
          alpha: 40,
          beta: 200,
        },
        ambient: { intensity: 0.3 },
      },
      viewControl: {
        alpha: 40,
        beta: 0,
        distance: 120,
      },
      postEffect: {
        enable: true,
        bloom: {
          enable: true,
          bloomIntensity: 0.2, // 让流光有微弱的霓虹发光感
        },
      },
    },
    series: [
      // 3D 散点
      {
        type: "scatter3D",
        coordinateSystem: "geo3D",
        symbol: "pin",
        symbolSize: 30,
        itemStyle: { color: "#ffdb5c", opacity: 1 },
        data: [{ name: "警告点", value: [116.46, 39.92, 10] }],
      },
      // 核心：仅最外层的边界流光
      {
        type: "lines3D",
        coordinateSystem: "geo3D",
        polyline: true, 
        effect: {
          show: true,
          period: 10,       // 速度调慢一点，环绕全城
          trailLength: 0.6, // 拖尾长度
          color: "#00ffff", 
          symbolSize: 4,    
        },
        lineStyle: {
          color: "#00ffff",
          width: 1,         
          opacity: 0.1,     // 底线几乎不可见
        },
        blendMode: 'lighter',
        data: lineData,
      },
      {
        type: "lines3D",
        coordinateSystem: "geo3D",
        polyline: true, 
        effect: {
          show: true,
          period: 10,       // 速度调慢一点，环绕全城
          trailLength: 0.6, // 拖尾长度
          color: "#00ffff", 
          symbolSize: 4,    
        },
        lineStyle: {
          color: "#00ffff",
          width: 1,         
          opacity: 0.1,     // 底线几乎不可见
        },
        blendMode: 'lighter',
        data: lineDataBottom,
      },
      {
        name: 'YellowPoints',
        type: "scatter3D",
        coordinateSystem: "geo3D",
        // 如果你有图片，使用 'image://url'，否则使用内置形状 'pin'
        // symbol: `image://${YELLOW_PIN_IMG}`, 
        symbol: 'pin', 
        symbolSize: 40, // 图标大小
        itemStyle: {
          color: "#ffdb5c", // 黄色
          opacity: 1,
          borderWidth: 1,
          borderColor: "#fff" // 加个白边让它在蓝色地图上更明显
        },
        label: {
          show: false, // 平时隐藏文字
          formatter: '{b}',
          textStyle: { color: '#ffdb5c', fontSize: 14, backgroundColor: 'rgba(0,0,0,0.5)' }
        },
        emphasis: {
          label: { show: true },
          itemStyle: { color: "#ffe699" }, // 高亮颜色变亮
          symbolSize: 50 // 鼠标悬停变大，产生简单的交互动画感
        },
        data: yellowData,
      },
      {
        name: 'YellowPoints',
        type: "scatter3D",
        coordinateSystem: "geo3D",
        // 如果你有图片，使用 'image://url'，否则使用内置形状 'pin'
        // symbol: `image://${YELLOW_PIN_IMG}`, 
        symbol: 'pin', 
        symbolSize: 40, // 图标大小
        itemStyle: {
          color: "#ffdb5c", // 黄色
          opacity: 1,
          borderWidth: 1,
          borderColor: "#fff" // 加个白边让它在蓝色地图上更明显
        },
        label: {
          show: false, // 平时隐藏文字
          formatter: '{b}',
          textStyle: { color: '#ffdb5c', fontSize: 14, backgroundColor: 'rgba(0,0,0,0.5)' }
        },
        emphasis: {
          label: { show: true },
          itemStyle: { color: "#ffe699" }, // 高亮颜色变亮
          symbolSize: 50 // 鼠标悬停变大，产生简单的交互动画感
        },
        data: yellowData,
      }
    ],
  };

  myChart.setOption(option);
  window.addEventListener('resize', () => myChart.resize());
});
</script>