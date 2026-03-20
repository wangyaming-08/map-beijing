<!-- EchartsMap.vue -->
<template>
  <div ref="chartContainer" class="chart-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import lineJSON from './utils/beijing-line.json'


const chartContainer = ref(null)
let myChart = null
const img2 = 'image://data:image/png;base64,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';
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
  const response = await fetch('/src/utils/beijing.json')
  const data = await response.json()
  return data
}


function initMap(mapData) {
  // 获取地图数据
  echarts.registerMap(mapName, mapData);
  const mapFeatures = mapData.features
  const linedata = [];

  mapFeatures.forEach(function (v) {
    // 地区名称
    const name = v.properties.name
    // 地区经纬度
    geoCoordMap[name] = v.properties.center

    // 先筛选当前地区的最外侧轮廓（单个数组里坐标点最多的那个）
    let maxCoordArr = [];
    v.geometry.coordinates.forEach(function (x) {
      const currentPoints = x[0] || x; 
      if (currentPoints.length > maxCoordArr.length) {
        maxCoordArr = currentPoints;
      }
    })
    // 只把最外侧轮廓加入linedata
    if (maxCoordArr.length > 0) {
      linedata.push([maxCoordArr]); // 保持原有格式结构
    }
  })
  const busLines = [].concat.apply([],linedata.map(function (busLine, idx) {
    var points = [];
    for (var i = 0; i < busLine[0].length; i += 1) {
      var pt = busLine[0][i];

      points.push([pt[0], pt[1]]);
    }
    return {
      coords: points,
      lineStyle: {
        normal: {
          color:'#00FFFF',
        }
      }
    };
  })
);
console.log('busLines', lineJSON[0].coords, busLines)


  const convertData = function (data) {
    const res = []
    for (let i = 0; i < data.length; i++) {
      const geoCoord = geoCoordMap[data[i].name]
      if (geoCoord) {
        res.push({
          name: data[i].name,
          value: geoCoord.concat(data[i].value)
        })
      }
    }
    return res
  }
  
  // 柱状体的主干
  function lineData() {
    return toolTipData.map((item) => {      
      return {
        coords: [geoCoordMap[item.name], [geoCoordMap[item.name][0], geoCoordMap[item.name][1] + 0.1]]
      }
    })
  }
  // 柱状体的顶部
  function scatterData() {
    return toolTipData.map((item) => {
      return [geoCoordMap[item.name][0], geoCoordMap[item.name][1] + 0.12, item]
    })
  }
  const option = {
    backgroundColor: "#003366",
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
      layoutSize: '120%',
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
          borderColor: "#c0f3fb",
          borderWidth: 1,
          shadowColor: "#8cd3ef",
          shadowOffsetY: 10,
          shadowBlur: 120
        },
        emphasis: {
          areaColor: "rgba(0,254,233,0.6)"
        }
      }
    }, 
    {
      type: "map",
      map: mapName,
      zlevel: -1,
      aspectScale: 1,
      zoom: 0.65,
      layoutCenter: ["50%", "51%"],
      layoutSize: "120%",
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
      layoutSize: "120%",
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
      layoutSize: "120%",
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
      layoutSize: "120%",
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
          type: 'lines',
          coordinateSystem: 'geo',
          polyline: true,
          data: lineJSON,
          lineStyle: {
            width: 0
          },
          effect: {
            constantSpeed: 200,
            show: true,
            trailLength: 0.8,
            symbolSize: 5
          },
          zlevel: 1
        },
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
        layoutSize: "120%",
        animation: false,
        markPoint: {
          symbol: "none"
        },
        data: data
      },
      // 柱状体的主干
      {
        type: 'lines',
        zlevel: 5,
        effect: {
          show: false,
          symbolSize: 5
        },
        lineStyle: {
          width: 6,
          color: 'rgba(249, 105, 13, .6)',
          opacity: 1,
          curveness: 0
        },
        label: {
          show: 0,
          position: 'end',
          formatter: '245'
        },
        silent: true,
        data: lineData()
      },
      // 柱状体的顶部
      {
        type: 'scatter',
        coordinateSystem: 'geo',
        geoIndex: 0,
        zlevel: 5,
        label: {
          normal: {
            show: true,
            formatter: function (params) {
              const name = params.data[2].name
              const value = params.data[2].value
              const text = `{tline|${name}} : {fline|${value}}个`
              return text
            },
            color: '#fff',
            rich: {
              fline: {
                color: '#fff',
                fontSize: 14,
                fontWeight: 600
              },
              tline: {
                color: '#ABF8FF',
                fontSize: 12
              }
            }
          },
          emphasis: {
            show: true
          }
        },
        itemStyle: {
          color: '#00FFF6',
          opacity: 1
        },
        symbol: img2,
        symbolSize: [110, 60],
        symbolOffset: [0, -20],
        z: 999,
        data: scatterData()
      },
      {
        name: 'Top 5',
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: convertData(toolTipData),
        showEffectOn: 'render',
        itemStyle: {
          normal: {
            color: '#00FFFF'
          }
        },
        rippleEffect: {
          scale: 5,
          brushType: 'stroke'
        },
        label: {
          normal: {
            formatter: '{b}',
            position: 'bottom',
            show: false,
            color: "#fff",
            distance: 10
          }
        },
        symbol: 'circle',
        symbolSize: [20, 10],
        itemStyle: {
          normal: {
            color: '#16ffff',
            shadowBlur: 10,
            shadowColor: '#16ffff'
          },
          opacity: 1
        },
        zlevel: 4
      }
    ]
  }
  myChart.setOption(option)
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