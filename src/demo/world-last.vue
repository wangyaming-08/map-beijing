<!-- EchartsMap.vue -->
<template>
  <div ref="chartContainer" class="chart-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'

const chartContainer = ref(null)
let myChart = null
const mapName = 'beijing'
const data = [
    { name: '北京', value: 5 },
    { name: '天津', value: 14 },
    { name: '河北', value: 157 },
    { name: '山西', value: 110 },
    { name: '内蒙古', value: 40 },
    { name: '辽宁', value: 40 },
    { name: '吉林', value: 40 },
    { name: '黑龙江', value: 60 },
    { name: '上海', value: 10 },
    { name: '江苏', value: 60 },
    { name: '浙江', value: 50 },
    { name: '安徽', value: 151 },
    { name: '福建', value: 60 },
    { name: '江西', value: 74 },
    { name: '山东', value: 200 },
    { name: '河南', value: 100 },
    { name: '湖北', value: 40 },
    { name: '湖南', value: 50 },
    { name: '重庆', value: 40 },
    { name: '四川', value: 120 },
    { name: '贵州', value: 135 },
    { name: '云南', value: 90 },
    { name: '西藏', value: 25 },
    { name: '陕西', value: 100 },
    { name: '甘肃', value: 60 },
    { name: '青海', value: 20 },
    { name: '宁夏', value: 110 },
    { name: '新疆', value: 32 },
    { name: '广东', value: 10 },
    { name: '广西', value: 100 },
    { name: '海南', value: 40 },
];

const toolTipData = [
    {
        name: '湖南',
        value: 5,
        areas: ["长沙", "株洲", "益阳"]
    },
    {
        name: '安徽',
        value: 3,
        areas: ["合肥", "芜湖"]
    },
    {
        name: '山东',
        value: 80,
        areas: ["济南", "青岛", "淄博", "烟台", "威海", "临沂"]
    },
    {
        name: '四川',
        value: 35,
        areas: ["成都", "攀枝花", "乐山", "泸州"]
    },
    {
        name: '云南',
        value: 27,
        areas: ["昆明", "玉溪", "丽江", "普洱", "临沧"]
    },
    {
        name: '黑龙江',
        value: 13,
        areas: ["哈尔滨", "鹤岗", "黑河", "绥化", "大庆", "佳木斯"]
    },
    {
        name: '甘肃',
        value: 42,
        areas: ["兰州", "嘉峪关", "天水", "酒泉"]
    },
    {
        name: '西藏',
        value: 74,
        areas: []
    }
];

const geoCoordMap = {
    '黑龙江': [127.9688, 45.368],
    '内蒙古': [110.3467, 41.4899],
    "吉林": [125.8154, 44.2584],
    '北京市': [116.4551, 40.2539],
    "辽宁": [123.1238, 42.1216],
    "河北": [114.4995, 38.1006],
    "天津": [117.4219, 39.4189],
    "山西": [112.3352, 37.9413],
    "陕西": [109.1162, 34.2004],
    "甘肃": [103.5901, 36.3043],
    "宁夏": [106.3586, 38.1775],
    "青海": [101.4038, 36.8207],
    "新疆": [87.611053, 43.828171],
    "西藏": [91.117212, 29.646922],
    "四川": [103.9526, 30.7617],
    "重庆": [108.384366, 30.439702],
    "山东": [117.1582, 36.8701],
    "河南": [113.4668, 34.6234],
    "江苏": [118.8062, 31.9208],
    "安徽": [117.29, 32.0581],
    "湖北": [114.3896, 30.6628],
    "浙江": [119.5313, 29.8773],
    "福建": [119.4543, 25.9222],
    "江西": [116.0046, 28.6633],
    "湖南": [113.0823, 28.2568],
    "贵州": [106.6992, 26.7682],
    "云南": [102.9199, 25.4663],
    "广东": [113.12244, 23.009505],
    "广西": [108.479, 23.1152],
    "海南": [110.3893, 19.8516],
    "台湾": [120.702967, 24.123621],
    '上海': [121.4648, 31.2891]

};

async function loadJson() {
  const response = await fetch('/src/utils/word.json')
  const data = await response.json()
  return data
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
      console.log("🚀 ~ lineData ~ item:", item.name, geoCoordMap[item.name])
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
      layoutSize: '150%',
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
          areaColor: 'rgba(58,149,253,1)',
          // areaColor: {
          //   type: "linear",
          //   x: 1200,
          //   y: 0,
          //   x2: 0,
          //   y2: 0,
          //   colorStops: [{
          //     offset: 0,
          //     color: "rgba(3,27,78,0.75)"
          //   }, {
          //     offset: 1,
          //     color: "rgba(58,149,253,0.75)"
          //   }],
          //   global: true
          // },
          borderColor: "#76eefd",
          borderWidth: 1,
          // shadowColor: "#8cd3ef",
          // shadowOffsetY: 10,
          // shadowBlur: 120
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
      layoutSize: "150%",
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
      layoutSize: "150%",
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
      layoutSize: "150%",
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
      layoutSize: "150%",
      roam: false,
      silent: true,
      itemStyle: {
        normal: {
          borderWidth: 5,
          borderColor: "rgba(5,9,57,0.8)",
          // shadowColor: "rgba(29, 111, 165,0.8)",
          // shadowOffsetY: 15,
          // shadowBlur: 10,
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
        layoutSize: "150%",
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