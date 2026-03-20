<template>
  <div class="map-container">
    <!-- 地图部分 -->
    <div ref="map" id="chart-map" />
  </div>
</template>

<script>
import 'echarts-gl';
import * as echarts from 'echarts';
import beijingJSon from './utils/beijing.json';
import WLImg from '/public/map.jpg';

export default {
  name: 'ChartMap',
  data() {
    return {
      chartMap: null,
      option: null
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.initMap();
    });
  },
  methods: {
    initMap() {
      this.chartMap = echarts.init(this.$refs.map);
      echarts.registerMap('homeMap', beijingJSon);

      this.option = {
        geo3D: {
          map: 'homeMap',
          roam: true,
          regionHeight: 5,
          itemStyle: {
            borderWidth: 2,
            borderColor: '#fdb347'
          },
          viewControl: {
            panMouseButton: 'left',
            rotateMouseButton: 'right',
            rotateSensitivity: 1, // 旋转操作的灵敏度，值越大越灵敏
            panSensitivity: 1, // 平移操作的灵敏度，值越大越灵敏
            zoomSensitivity: 1, // 缩放操作的灵敏度，值越大越灵敏
            distance: 120,
            minAlpha: 5, // 上下旋转的最小 alpha 值。即视角能旋转到达最上面的角度。[ default: 5 ]
            maxAlpha: 90, // 上下旋转的最大 alpha 值。即视角能旋转到达最下面的角度。[ default: 90 ]
            minBeta: -360, // 左右旋转的最小 beta 值。即视角能旋转到达最左的角度。[ default: -80 ]
            maxBeta: 360 // 左右旋转的最大 beta 值。即视角能旋转到达最右的角度。[ default: 80 ]
          },
          emphasis: {
            label: {
              show: true,
              distance: 1,
              position: 'top',
              lineHeight: 20,
              padding: [8, 10],
              backgroundColor: 'rgba(0,0,0,0.7)',
              color: '#fff',
              fontSize: 15,
              borderWidth: 1.5,
              borderRadius: 5,
              borderColor: '#06b2f7'
            }
          },
          // 将echarts设置为纹理
          shading: 'realistic',
          realisticMaterial: {
            // 引入纹理贴图
            detailTexture: WLImg,
            textureTiling: 1
          },
          light: {
            //光照阴影
            main: {
              intensity: 1, //光照强度
              shadow: true, //是否显示阴影
              shadowQuality: 'medium', //阴影质量
              alpha: 20,
              beta: 10
            },
            ambient: {
              intensity: 0.7
            }
          }
        },
        series: [
         
        ]
      };

      this.chartMap.setOption(this.option);
      window.addEventListener('resize', () => {
        this.chartMap.resize();
      });
    }
  },
  beforeDestroy() {
    if (!this.chartMap) {
      return;
    }
    this.chartMap.dispose();
    this.ChartMap = null;
  }
};
</script>

<style scoped lang="scss">
.map-container {
  width: 100%;
  height: 100vh;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  #chart-map {
    width: calc(100vw - 40px);
    height: 100%;
  }
}
</style>
