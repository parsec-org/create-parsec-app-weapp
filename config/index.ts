import path from 'path'
import { defineConfig, type UserConfigExport } from '@tarojs/cli'
import TsconfigPathsPlugin from 'tsconfig-paths-webpack-plugin'
import { WeappTailwindcss } from 'weapp-tailwindcss/webpack'
import devConfig from './dev'
import prodConfig from './prod'

const projectRoot = path.resolve(__dirname, '..')

const weappTailwindcssOptions = {
  cssOptions: {
    rem2rpx: true
  },
  tailwindcssBasedir: projectRoot,
  injectAdditionalCssVarScope: true,
  cssEntries: [path.resolve(projectRoot, 'src/app.css')]
}

function registerWeappTailwindcss(chain) {
  chain.merge({
    plugin: {
      'weapp-tailwindcss': {
        plugin: WeappTailwindcss,
        args: [weappTailwindcssOptions]
      }
    }
  })
}

// https://taro-docs.jd.com/docs/next/config#defineconfig-辅助函数
export default defineConfig<'webpack5'>(async (merge, { command, mode }) => {
  console.log('command：', command)
  console.log('mode：', mode)
  const baseConfig: UserConfigExport<'webpack5'> = {
    projectName: 'parsec-weapp',
    date: '2026-4-14',
    designWidth: 375,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2
    },
    sourceRoot: 'src',
    outputRoot: 'dist',
    // 开启 HTML 插件
    plugins: ['@tarojs/plugin-html'],
    defineConstants: {},
    copy: {
      patterns: [],
      options: {}
    },
    framework: 'react',
    compiler: {
      type: 'webpack5',
      prebundle: {
        enable: false
      }
    },
    cache: {
      enable: false // Webpack 持久化缓存配置，建议开启。默认配置请参考：https://docs.taro.zone/docs/config-detail#cache
    },
    // NutUI 4 的 calc() 内含嵌套 var()，cssnano 的 postcss-calc 无法解析
    csso: {
      config: {
        calc: false
      }
    },
    // 配置全局 Scss 变量
    sass: {
      data: '@import "@nutui/nutui-react-taro/dist/styles/variables.scss";'
      // JMAPP 主题
      // data: `@import '@nutui/nutui-react-taro/dist/styles/variables-jmapp.scss';`
      // JRKF 主题
      // data: `@import '@nutui/nutui-react-taro/dist/styles/variables-jrkf.scss';`
    },
    // mini / h5 均需静默 NutUI 4 SCSS 的 @import 与全局内置函数弃用告警
    mini: {
      sassLoaderOption: {
        sassOptions: {
          silenceDeprecations: ['import', 'global-builtin']
        }
      },
      postcss: {
        pxtransform: {
          enable: true,
          config: {
            selectorBlackList: ['nut-']
          }
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: 'module', // 转换模式，取值为 global/module
            generateScopedName: '[name]__[local]___[hash:base64:5]'
          }
        }
      },
      webpackChain(chain) {
        chain.resolve.plugin('tsconfig-paths').use(TsconfigPathsPlugin)
        registerWeappTailwindcss(chain)
      }
    },
    h5: {
      sassLoaderOption: {
        sassOptions: {
          silenceDeprecations: ['import', 'global-builtin']
        }
      },
      publicPath: '/',
      staticDirectory: 'static',
      output: {
        filename: 'js/[name].[hash:8].js',
        chunkFilename: 'js/[name].[chunkhash:8].js'
      },
      miniCssExtractPluginOption: {
        ignoreOrder: true,
        filename: 'css/[name].[hash].css',
        chunkFilename: 'css/[name].[chunkhash].css'
      },
      postcss: {
        autoprefixer: {
          enable: true,
          config: {}
        },
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
          config: {
            namingPattern: 'module', // 转换模式，取值为 global/module
            generateScopedName: '[name]__[local]___[hash:base64:5]'
          }
        }
      },
      webpackChain(chain) {
        chain.resolve.plugin('tsconfig-paths').use(TsconfigPathsPlugin)
        registerWeappTailwindcss(chain)
      }
    },
    rn: {
      appName: 'taroDemo',
      postcss: {
        cssModules: {
          enable: false // 默认为 false，如需使用 css modules 功能，则设为 true
        }
      }
    },
    alias: {
      '@/config': path.resolve(__dirname, '..', 'src/config'),
      '@/utils': path.resolve(__dirname, '..', 'src/utils'),
      '@/components': path.resolve(__dirname, '..', 'src/components'),
      '@/assets': path.resolve(__dirname, '..', 'src/assets'),
      '@/pages': path.resolve(__dirname, '..', 'src/pages'),
      '@/servers': path.resolve(__dirname, '..', 'src/services'),
      '@/package': path.resolve(__dirname, '..', 'package.json'),
      '@/project': path.resolve(__dirname, '..', 'project.config.json')
    }
  }
  if (process.env.NODE_ENV === 'development') {
    // 本地开发构建配置（不混淆压缩）
    return merge({}, baseConfig, devConfig)
  }
  // 生产构建配置（默认开启压缩混淆等）
  return merge({}, baseConfig, prodConfig)
})
