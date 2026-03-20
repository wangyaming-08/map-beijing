<template>
  <div ref="chartContainer" class="chart-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import chinaJson from './utils/china.json'; // 本地中国地图JSON（可选）

// 定义DOM容器引用
const chartContainer = ref(null);
// 定义echarts实例引用
let myChart = null;

// 1. 数据定义 (完全保留原有数据)
const mapName = 'china';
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
  { name: '湖南', value: 5, areas: ["长沙", "株洲", "益阳"] },
  { name: '安徽', value: 3, areas: ["合肥", "芜湖"] },
  { name: '山东', value: 80, areas: ["济南", "青岛", "淄博", "烟台", "威海", "临沂"] },
  { name: '四川', value: 35, areas: ["成都", "攀枝花", "乐山", "泸州"] },
  { name: '云南', value: 27, areas: ["昆明", "玉溪", "丽江", "普洱", "临沧"] },
  { name: '黑龙江', value: 13, areas: ["哈尔滨", "鹤岗", "黑河", "绥化", "大庆", "佳木斯"] },
  { name: '甘肃', value: 42, areas: ["兰州", "嘉峪关", "天水", "酒泉"] },
  { name: '西藏', value: 74, areas: [] },
];

const geoCoordMap = {
  '北京': [116.4551, 40.2539],
  '黑龙江': [127.9688, 45.368],
  '内蒙古': [110.3467, 41.4899],
  "吉林": [125.8154, 44.2584],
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

// 转换坐标数据为ECharts需要的格式
const scatterData = [];
for (const name in geoCoordMap) {
  scatterData.push({
    name: name,
    value: geoCoordMap[name].concat([Math.random() * 100 + 100]),
    symbolSize: 8,
    itemStyle: {
      color: '#fff'
    }
  });
}

// 提取南海诸岛隐藏配置为公共常量，避免重复编写
const hideSouthChinaSea = [] || [{
  name: '南海诸岛',
  itemStyle: {
    areaColor: 'transparent', // 区域透明
    borderColor: 'transparent' // 边框透明
  },
  label: {
    show: false // 隐藏标签
  }
}];


// 过滤地图JSON中的零碎岛屿数据
const filterMapData = (chinaJson) => {
  console.log("🚀 ~ filterMapData ~  JSON.stringify(chinaJson);:",  JSON.stringify(chinaJson))
  return chinaJson;
  if (!chinaJson || !chinaJson.features) return chinaJson;
  
  // 保留省级行政区（过滤掉南海诸岛、小岛等小地理单元）
  chinaJson.features = chinaJson.features.filter(feature => {
    const properties = feature.properties || {};
    const name = properties.name || '';
    const adcode = properties.adcode || '';
    
    // 条件1: 保留省级行政区（adcode为2位，如11=北京，44=广东）
    // 条件2: 排除名称包含"岛"、"礁"、"沙"、"滩"等的零碎地理单元
    // 条件3: 排除南海诸岛相关
    const isProvince = adcode.toString().length === 2;
    const isIsland = /岛|礁|沙|滩|南海诸岛/.test(name);
    
    return isProvince && !isIsland;
  });
  
  return chinaJson;
};

// 初始化图表方法
const initChart = (chinaJson) => {
  // 注册地图
  echarts.registerMap(mapName, chinaJson);

  // 纹理图片处理
  const imgUrl = new Image();
  // 注意：Vue项目中静态资源建议放在public目录下，路径需适配
  imgUrl.src = '/map.jpg'; 

  imgUrl.onload = () => {
   const option = {
                backgroundColor: "#003366",
                title: {
                    show: true,
                    x: 'center',
                    top: "10",
                    textStyle: {
                        color: "#fff",
                        fontFamily: "等线",
                        fontSize: 18,
                    },
                },
                geo: [
                    {
                        layoutCenter: ['50%', '50%'], //位置
                        layoutSize: '180%', //大小
                        show: true,
                        map: mapName,
                        roam: false,
                        zoom: 0.65,
                        aspectScale: 1,
                        regions: hideSouthChinaSea, // 应用南海诸岛隐藏配置
                        label: {
                            normal: {
                                show: false,
                                textStyle: {
                                    color: '#fff'
                                }
                            },
                            emphasis: {
                                show: false,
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
                    },
                    // 第一层：带纹理的主层
                    {
                        type: "map",
                        map: mapName,
                        zlevel: -1,
                        aspectScale: 1,
                        zoom: 0.65,
                        layoutCenter: ["50%", "53%"],
                        layoutSize: "180%",
                        roam: false,
                        silent: true,
                        regions: hideSouthChinaSea, // 应用南海诸岛隐藏配置
                        itemStyle: {
                            normal: {
                                borderWidth: 1,
                                borderColor: "rgba(58,149,253,0.8)",
                                shadowColor: "rgba(172, 122, 255,0.5)",
                                shadowOffsetY: 5,
                                shadowBlur: 15,
                                areaColor: "rgba(5,21,35,0.1)",
                            }
                        }
                    },
                    // 第二、三、四层：形成 3D 阴影层叠效果
                    {
                        type: "map",
                        map: mapName,
                        zlevel: -2,
                        aspectScale: 1,
                        zoom: 0.65,
                        layoutCenter: ["50%", "52%"],
                        layoutSize: "180%",
                        roam: false,
                        silent: true,
                        regions: hideSouthChinaSea, // 应用南海诸岛隐藏配置
                        itemStyle: {
                            normal: {
                                borderWidth: 1,
                                borderColor: "rgba(58,149,253,0.6)",
                                shadowColor: "rgba(65, 214, 255,1)",
                                shadowOffsetY: 5,
                                shadowBlur: 15,
                                areaColor: "transpercent",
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
                        layoutSize: "180%",
                        roam: false,
                        silent: true,
                        regions: hideSouthChinaSea, // 应用南海诸岛隐藏配置
                        itemStyle: {
                            normal: {
                                borderWidth: 1,
                                borderColor: "rgba(58,149,253,0.4)",
                                shadowColor: "rgba(58,149,253,1)",
                                shadowOffsetY: 15,
                                shadowBlur: 10,
                                areaColor: "transpercent",
                            },
                        },
                    },
                    {
                        type: "map",
                        map: mapName,
                        zlevel: -4,
                        aspectScale: 1,
                        zoom: 0.65,
                        layoutCenter: ["50%", "54%"],
                        layoutSize: "180%",
                        roam: false,
                        silent: true,
                        regions: hideSouthChinaSea, // 应用南海诸岛隐藏配置
                        regions: [{
                            name: '南海诸岛',
                            itemStyle: {
                                // 设置为完全透明
                                areaColor: 'transparent',
                                borderColor: 'transparent'
                            },
                            label: {
                                show: false  // 隐藏标签
                            }
                        }],
                        itemStyle: {
                            normal: {
                                borderWidth: 5,
                                borderColor: "rgba(5,9,57,0.8)",
                                shadowColor: "rgba(29, 111, 165,0.8)",
                                shadowOffsetY: 15,
                                shadowBlur: 10,
                                areaColor: "rgba(5,21,35,0.1)",
                            },
                        },
                    }
                ],
                series: [
                    {
                        type: 'map',
                        map: mapName,
                        geoIndex: 0,
                        aspectScale: 1, //长宽比
                        zoom: 0.65,
                        showLegendSymbol: true,
                        roam: true,
                        regions: hideSouthChinaSea, // 应用南海诸岛隐藏配置
                        label: {
                            normal: {
                                show: true,
                                textStyle: {
                                    color: "#fff",
                                    fontSize: "120%"
                                },
                            },
                            emphasis: {
                                show: false,
                            },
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
                                        color: "rgba(3,27,78,0.75)", // 0% 处的颜色
                                    }, {
                                        offset: 1,
                                        color: "rgba(58,149,253,0.75)", // 50% 处的颜色
                                    },],
                                    global: true, // 缺省为 false
                                },
                                borderColor: "#fff",
                                borderWidth: 0.2,
                            },
                        },
                        layoutCenter: ["50%", "50%"],
                        layoutSize: "180%",
                        animation: false,
                        markPoint: {
                            symbol: "none"
                        },
                        data: data,
                    }, {
                        name: '坐标点',
                        type: 'effectScatter',
                        coordinateSystem: 'geo',
                        data: scatterData,
                        symbolSize: function (val) {
                            return val[2] / 10; // 根据第三个值调整大小
                        },
                        showEffectOn: 'render',
                        rippleEffect: {
                            brushType: 'stroke'
                        },
                        hoverAnimation: true,
                        label: {
                            formatter: '{b}',
                            position: 'right',
                            show: true
                        },
                        itemStyle: {
                            color: {
                                type: 'radial',
                                x: 0.5,
                                y: 0.5,
                                r: 0.5,
                                colorStops: [
                                    {
                                        offset: 0,
                                        color: 'rgba(255, 255, 255, 1)' // 中心白色
                                    },
                                    {
                                        offset: 1,
                                        color: 'rgba(255, 255, 255, 0)' // 边缘透明
                                    }
                                ]
                            },
                            shadowBlur: 10,
                            shadowColor: 'rgba(255, 255, 255, 0.5)'
                        },
                        zlevel: 1
                    }
                ]
            };

    myChart.setOption(option);
  };

  // 点击事件
  myChart.on('click', function (params) {
    console.log("这是点击部位的参数", params);
    if (params.name) {
      console.log("点击省份:", params.name, "坐标:", geoCoordMap[params.name]);
    }
  });
};

// 加载地图数据并初始化图表
const loadMapAndInit = async () => {
  try {
    // const res = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json');
    // let chinaJson = await res.json();
    // // 过滤掉零碎岛屿数据
    // chinaJson = filterMapData(chinaJson);
    initChart(chinaJson);
  } catch (error) {
    console.error('加载地图数据失败:', error);
  }
};

// 窗口自适应处理
const resizeHandler = () => {
  if (myChart) {
    myChart.resize();
  }
};

// 挂载时初始化
onMounted(() => {
  // 初始化echarts实例
  myChart = echarts.init(chartContainer.value);
  // 加载地图并初始化图表
  loadMapAndInit();
  // 添加窗口resize监听
  window.addEventListener('resize', resizeHandler);
});

// 卸载时销毁实例和监听
onUnmounted(() => {
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
  window.removeEventListener('resize', resizeHandler);
});
</script>

<style scoped>
.chart-container {
  width: 100vw;
  height: 100vh;
}

/* 全局样式适配，若需要作用于根节点可使用:deep或全局样式 */
:root {
  margin: 0;
  padding: 0;
}

body,
html {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #003366;
}
</style>