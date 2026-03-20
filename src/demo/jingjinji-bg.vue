<!-- EchartsMap.vue -->
<template>
  <div ref="chartContainer" class="chart-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import mapJSON from './utils/beijing.json'

const chartContainer = ref(null)
let myChart = null
const mapName = 'beijing'
const data = [
  { name: '东城区', value: 5, areas: ["东华门街道", "景山街道", "交道口街道"] },
  { name: '西城区', value: 3, areas: ["西长安街街道", "新街口街道", "德胜街道"] },
  { name: '朝阳区', value: 10, areas: ["朝外街道", "三里屯街道", "望京街道"] },
  { name: '海淀区', value: 35, areas: ["海淀街道", "中关村街道", "西三旗街道"] },
  { name: '丰台区', value: 27, areas: ["丰台街道", "马家堡街道", "方庄街道"] },
  { name: '石景山区', value: 13, areas: ["八角街道", "古城街道", "苹果园街道"] },
  { name: '通州区', value: 42, areas: ["新华街道", "玉桥街道", "潞源街道"] },
  { name: '顺义区', value: 74, areas: ["胜利街道", "光明街道", "仁和地区"] },
  { name: '昌平区', value: 18, areas: ["城北街道", "城南街道", "回龙观街道"] },
  { name: '大兴区', value: 22, areas: ["兴丰街道", "清源街道", "林校路街道"] },
  { name: '房山区', value: 29, areas: ["城关街道", "新镇街道", "向阳街道"] },
  { name: '门头沟区', value: 15, areas: ["大峪街道", "城子街道", "东辛房街道"] },
  { name: '怀柔区', value: 48, areas: ["龙山街道", "泉河街道", "怀柔地区"] },
  { name: '平谷区', value: 82, areas: ["滨河街道", "兴谷街道", "平谷地区"] },
  { name: '密云区', value: 38, areas: ["鼓楼街道", "果园街道", "檀营地区"] },
  { name: '延庆区', value: 19, areas: ["儒林街道", "香水园街道", "百泉街道"] }
]

const toolTipData = [
  { name: '东城区', value: 5, areas: ["东华门街道", "景山街道", "交道口街道"] },
  { name: '西城区', value: 3, areas: ["西长安街街道", "新街口街道", "德胜街道"] },
  { name: '朝阳区', value: 10, areas: ["朝外街道", "三里屯街道", "望京街道"] },
  { name: '海淀区', value: 35, areas: ["海淀街道", "中关村街道", "西三旗街道"] },
  { name: '丰台区', value: 27, areas: ["丰台街道", "马家堡街道", "方庄街道"] },
  { name: '石景山区', value: 13, areas: ["八角街道", "古城街道", "苹果园街道"] },
  { name: '通州区', value: 42, areas: ["新华街道", "玉桥街道", "潞源街道"] },
  { name: '顺义区', value: 74, areas: ["胜利街道", "光明街道", "仁和地区"] },
  { name: '昌平区', value: 18, areas: ["城北街道", "城南街道", "回龙观街道"] },
  { name: '大兴区', value: 22, areas: ["兴丰街道", "清源街道", "林校路街道"] },
  { name: '房山区', value: 29, areas: ["城关街道", "新镇街道", "向阳街道"] },
  { name: '门头沟区', value: 15, areas: ["大峪街道", "城子街道", "东辛房街道"] },
  { name: '怀柔区', value: 48, areas: ["龙山街道", "泉河街道", "怀柔地区"] },
  { name: '平谷区', value: 82, areas: ["滨河街道", "兴谷街道", "平谷地区"] },
  { name: '密云区', value: 38, areas: ["鼓楼街道", "果园街道", "檀营地区"] },
  { name: '延庆区', value: 19, areas: ["儒林街道", "香水园街道", "百泉街道"] }
];

const geoCoordMap = {}

async function loadJson() {
  const bj = await (await fetch('/src/utils/beijing.json')).json();
  const tj = await (await fetch('/src/utils/tianjin.json')).json();
  const hb = await (await fetch('/src/utils/hebei.json')).json();

  // 为不同地区的 feature 增加标识
  bj.features.forEach(f => f.properties.parentRegion = '北京');
  tj.features.forEach(f => f.properties.parentRegion = '天津');
  hb.features.forEach(f => f.properties.parentRegion = '河北');

  hb.features = [...hb.features, ...bj.features, ...tj.features];

  return hb;
}

function initMap(mapData) {
  // 获取地图数据
  echarts.registerMap(mapName, mapData);
  const mapFeatures = mapData.features
  mapFeatures.forEach(function (v) {
    // 地区名称
    const name = v.properties.name
    // 地区经纬度
    geoCoordMap[name] = v.properties.center
  })

    // 纹理图片处理
  const imgUrl = new Image();
  // 注意：Vue项目中静态资源建议放在public目录下，路径需适配
  imgUrl.src = '/map.jpg'; 

  imgUrl.onload = () => {
  const option = {
    backgroundColor: "#003366",
    title: {
      show: true,
      text: "项目分布图",
      x: 'center',
      top: "0",
      textStyle: {
        color: "#fff",
        fontFamily: "等线",
        fontSize: 18
      }
    },
    tooltip: {
      trigger: 'none',
      formatter: function (params) {
        if (typeof params.value[2] == 'undefined') {
          let toolTiphtml = ''
          for (let i = 0; i < toolTipData.length; i++) {
            if (params.name == toolTipData[i].name) {
              toolTiphtml += toolTipData[i].name + "：" + toolTipData[i].value
            }
          }
          return toolTiphtml
        } else {
          let toolTiphtml = ''
          for (let i = 0; i < toolTipData.length; i++) {
            if (params.name == toolTipData[i].name) {
              toolTiphtml += toolTipData[i].name + "：" + toolTipData[i].value
            }
          }
          return toolTiphtml
        }
      },
      backgroundColor: "#fff",
      borderColor: "#333",
      padding: [5, 10],
      textStyle: {
        color: "#333",
        fontSize: "16"
      }
    },
    geo: [
      {
      layoutCenter: ['50%', '50%'],
      layoutSize: '90%',
      show: true,
      map: mapName,
      roam: false,
      zoom: 0.65,
      aspectScale: 1,
      label: {
        normal: {
          show: false,
          textStyle: {
            color: '#fff'
          }
        },
        emphasis: {
          show: true,
          textStyle: {
            color: '#fff'
          }
        }
      },
      itemStyle: {
        normal: {
            areaColor: {
                image: imgUrl, //替换为自己想要的地图纹理
                repeat: 'repeat'
            },
            borderColor: "#c0f3fb",
            borderWidth: 1,
            shadowColor: "#8cd3ef",
            shadowOffsetY: 10,
            shadowBlur: 120,
        },
        emphasis: {
            areaColor: "rgba(0,254,233,0.6)",
        }
    }
      // itemStyle: {
      //   normal: {
      //     areaColor: {
      //       type: "linear",
      //       x: 1200,
      //       y: 0,
      //       x2: 0,
      //       y2: 0,
      //       colorStops: [{
      //         offset: 0,
      //         color: "rgba(3,27,78,0.75)"
      //       }, {
      //         offset: 1,
      //         color: "rgba(58,149,253,0.75)"
      //       }],
      //       global: true
      //     },
      //     borderColor: "#c0f3fb",
      //     borderWidth: 1,
      //     shadowColor: "#8cd3ef",
      //     shadowOffsetY: 10,
      //     shadowBlur: 120
      //   },
      //   emphasis: {
      //     areaColor: "rgba(0,254,233,0.6)"
      //   }
      // }
    }, 
    {
      type: "map",
      map: mapName,
      zlevel: -1,
      aspectScale: 1,
      zoom: 0.65,
      layoutCenter: ["50%", "51%"],
      layoutSize: "90%",
      roam: false,
      silent: true,
      itemStyle: {
        normal: {
          borderWidth: 1,
          borderColor: "rgba(58,149,253,0.8)",
          shadowColor: "rgba(172, 122, 255,0.5)",
          shadowOffsetY: 5,
          shadowBlur: 15,
          areaColor: "rgba(5,21,35,0.1)"
        }
      }
    }, 
    {
      type: "map",
      map: mapName,
      zlevel: -2,
      aspectScale: 1,
      zoom: 0.65,
      layoutCenter: ["50%", "52%"],
      layoutSize: "90%",
      roam: false,
      silent: true,
      itemStyle: {
        normal: {
          borderWidth: 1,
          borderColor: "rgba(58,149,253,0.6)",
          shadowColor: "rgba(65, 214, 255,1)",
          shadowOffsetY: 5,
          shadowBlur: 15,
          areaColor: "transparent"
        }
      }
    }, 
    {
      type: "map",
      map: mapName,
      zlevel: -3,
      aspectScale: 1,
      zoom: 0.65,
      layoutCenter: ["50%", "53%"],
      layoutSize: "90%",
      roam: false,
      silent: true,
      itemStyle: {
        normal: {
          borderWidth: 1,
          borderColor: "rgba(58,149,253,0.4)",
          shadowColor: "rgba(58,149,253,1)",
          shadowOffsetY: 15,
          shadowBlur: 10,
          areaColor: "transparent"
        }
      }
    }, 
    {
      type: "map",
      map: mapName,
      zlevel: -4,
      aspectScale: 1,
      zoom: 0.65,
      layoutCenter: ["50%", "54%"],
      layoutSize: "90%",
      roam: false,
      silent: true,
      itemStyle: {
        normal: {
          borderWidth: 5,
          borderColor: "rgba(5,9,57,0.8)",
          shadowColor: "rgba(29, 111, 165,0.8)",
          shadowOffsetY: 15,
          shadowBlur: 10,
          areaColor: "rgba(5,21,35,0.1)"
        }
      }
    }],
    series: [
      {
        type: 'map',
        map: mapName,
        geoIndex: 0,
        aspectScale: 1,
        zoom: 0.65,
        showLegendSymbol: true,
        roam: true,
        label: {
          normal: {
            show: true,
            textStyle: {
              color: "#fff",
              fontSize: "120%"
            }
          }
        },
        itemStyle: {
          normal: {
            areaColor: {
              type: "linear",
              x: 1200,
              y: 0,
              x2: 0,
              y2: 0,
              colorStops: [{
                offset: 0,
                color: "rgba(3,27,78,0.75)"
              }, {
                offset: 1,
                color: "rgba(58,149,253,0.75)"
              }],
              global: true
            },
            borderColor: "#fff",
            borderWidth: 0.2
          }
        },
        layoutCenter: ["50%", "50%"],
        layoutSize: "90%",
        animation: false,
        markPoint: {
          symbol: "none"
        },
        data: data
      },
    ]
  }

  myChart.setOption(option)
  }
}

onMounted(async () => {
  await nextTick()
  
  if (!chartContainer.value) return
  
  // 初始化 ECharts 实例
  myChart = echarts.init(chartContainer.value)
  
  // 加载地图数据并初始化
  try {
    const mapData = await loadJson()
    initMap(mapData)
  } catch (error) {
    console.error('加载地图数据失败:', error)
  }
  
  // 监听窗口大小变化，重新调整图表
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  // 移除事件监听
  window.removeEventListener('resize', handleResize)
  
  // 销毁 ECharts 实例
  if (myChart) {
    myChart.dispose()
    myChart = null
  }
})

function handleResize() {
  if (myChart) {
    myChart.resize()
  }
}
</script>

<style scoped>
.chart-container {
  width: 100vw;
  height: 100vh;
}
</style>