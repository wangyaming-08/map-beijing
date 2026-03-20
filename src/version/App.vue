<template>
    <div>
        <div style="width: 100%; height: 100%;">
            <div class="contanier"></div>
            <div ref="mapContainer" id="mapContainer" style="width: 100%; height: 100vh;"></div>
        </div>
    </div>
</template>
<script>
import * as echarts from 'echarts'
import "echarts-gl";
import geoJson from './utils/china.json'
import mapSvg from './assets/map.svg'
export default {
    data() {

    },
    mounted() {
        const chinaName = 'china';
        const chinaData = [{ name: '北京市', value: [116.405285, 39.904989] },{ name: '成都', value: [104.0657, 30.6598] },{ name: '上海', value: [121.4737, 31.2304] },{ name: '拉萨', value: [91.11, 29.97] }];
        const myChart = echarts.init(document.getElementById('mapContainer'));
        this.initChart('china', chinaData, myChart)
    },
    methods: {
        initChart(name, data, myChart) {
            // const myChart = echarts.init(this.$refs.mapContainer);
            echarts.registerMap("china", geoJson); // 注册地图
            const canvas = document.createElement(`canvas`);
            var mapBg = echarts.init(canvas, null, {
                width: 1024,
                height: 1024,
            });
            const chartOption = this.LoadMapping(name);
            mapBg.setOption(chartOption);
            let option = {
                backgroundColor: '#000000',
                // 上层
                geo3D: {
                    map: 'china',
                    regionHeight: 2.1, //地图厚度
                    label: {
                        show: false,
                        color: '#fff',
                    },
                    itemStyle: {
                        borderWidth: 1, //分界线宽度
                        borderColor: '#fff', //分界线颜色
                    },
                    emphasis: {
                        label: {
                            show: false,
                        },
                    },
                    shading: 'color', // lambert  color  realistic  只有为color时，可以设置colorMaterial，实现将平面地图贴在3D地图上
                    colorMaterial: {
                        detailTexture: mapBg, // 纹理贴图
                        textureTiling: 1, // 尝试增加平铺次数
                    },
                    viewControl: {
                        distance: 90, // 地图视角 控制初始大小
                        beta: 0, //旋转视角
                        alpha: 60, //视角
                        center: [0, 0, 0],
                    },
                },
                series: [
                    // 下层
                    {
                        type: "map3D",
                        map: "china",
                        regionHeight: 2, //地图厚度
                        label: {
                            show: false,
                            color: '#ff000000',
                        },
                        itemStyle: {
                            normal: {
                                color: "rgba(52, 299, 218, 1)",
                            }
                        },
                        viewControl: {
                            distance: 90, // 地图视角 控制初始大小
                            beta: 0, //旋转视角
                            alpha: 60, //视角
                            center: [0, 0, 0],
                        },
                    },
                ],
            }
            myChart.setOption(option, true);
        },
        // 2D地图
        LoadMapping(name) {
            var chartOption = {
                geo: {
                    show: true,
                    map: name,
                    top: '0',
                    width: 1024,
                    label: {
                        position: 'top',
                        distance: 4,
                        normal: {
                            show: true,
                            textStyle: {
                                color: '#fff'
                            }
                        },
                    },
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
                        areaColor: {
                            type: 'pattern',
                            image: mapSvg, // 贴图（山形地貌图）
                            repeat: 'no-repeat',
                            
                        },
                    },
                },

                series: [
                    {
                        type: `effectScatter`,  // 散点, scatter不能实现涟漪效果
                        coordinateSystem: `geo`,
                        showEffectOn: 'render',
                        zlevel: 5,
                        rippleEffect: {
                            period: 5,
                            scale: 4,
                            brushType: 'fill'
                        },

                        hoverAnimation: true,
                        itemStyle: {
                            normal: {
                                color: 'yellow',
                                shadowBlur: 10,
                                shadowColor: '#333'
                            }
                        },
                        symbolSize: 16,
                        data: [{ name: '北京市', value: [116.405285, 39.904989] },
                            { name: '成都', value: [104.0657, 30.6598] },
                            { name: '上海', value: [121.4737, 31.2304] },
                            { name: '拉萨', value: [91.11, 29.97] },
                        ]
                    },
                    {
                        type: 'lines',
                        zlevel: 6,
                        effect: {
                            show: true,
                            period: 4, //箭头指向速度，值越小速度越快
                            trailLength: 0.4, //特效尾迹长度[0,1]值越大，尾迹越长重
                            symbol: 'arrow', //箭头图标
                            symbolSize: 7, //图标大小
                        },
                        lineStyle: {
                            normal: {
                                color:'#1DE9B6', //尾迹线条颜色
                                width: 3,
                                opacity: 0.6,
                                // opacity: 0.2, //尾迹线条透明度
                                curveness: .3 //尾迹线条曲直度
                            }
                        },
                            data: [
                                {coords: [[104.0657, 30.6598],[116.405285, 39.904989]]}
                            , {coords: [[121.4737, 31.2304],[116.405285, 39.904989]]}
                            , {coords: [[91.11, 29.97],[116.405285, 39.904989]]}
                            ]
                        }

                ]
            }

            return chartOption;
        }
    }
}
</script>

