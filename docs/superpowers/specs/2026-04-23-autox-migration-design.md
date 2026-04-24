# AutoX.js 迁移设计文档

**日期**: 2026-04-23
**项目**: ad-deeke (DeekeScript → AutoX.js)
**状态**: 草稿，待审批

---

## 1. 背景与目标

### 1.1 现状

当前项目 `ad-deeke` 是一个基于 DeekeScript 引擎的 Android 自动化脚本，主要功能是抖音（及快手、小红书、微信等）自动化营销。项目包含 107 个 JS 文件，2311 处 DeekeScript API 调用。

核心问题：DeekeScript App 是闭源商业产品，用户仅有使用权，无法完全掌控运行环境。

### 1.2 目标

将项目迁移至 AutoX.js（开源，基于 Auto.js 4.1），实现：
- **完全掌控运行环境**：不再依赖闭源商业 App
- **最小代码改动**：通过适配器层保留现有业务逻辑
- **渐进式迁移**：先迁移抖音模块验证可行性，再扩展到其他平台

---

## 2. API 兼容性分析

### 2.1 核心自动化 API（完全兼容）

DeekeScript 和 AutoX.js 共享 Auto.js 4.1 的 API 设计风格，以下 API **无需任何改动**：

| API | DeekeScript 用法 | AutoX.js 用法 | 差异 |
|-----|------------------|---------------|------|
| **UiSelector** | `UiSelector().id('...')` | `UiSelector().id('...')` | 完全一致 |
| **UiObject** | `.text()`, `.desc()`, `.bounds()`, `.click()` | `.text()`, `.desc()`, `.bounds()`, `.click()` | 完全一致 |
| **UiObject.filter()** | `.filter(v => v.isVisibleToUser())` | `.filter(v => v.isVisibleToUser())` | 完全一致 |
| **click()** | `click(x, y)` | `click(x, y)` | 完全一致 |
| **swipe()** | `swipe(x1, y1, x2, y2, duration)` | `swipe(x1, y1, x2, y2, duration)` | 完全一致 |
| **back()** | `back()` | `back()` | 完全一致 |
| **home()** | `home()` | `home()` | 完全一致 |
| **sleep()** | `sleep(ms)` | `sleep(ms)` | 完全一致 |
| **log()** | `log(...)` | `log(...)` | 完全一致 |
| **toast()** | `toast(text)` | `toast(text)` | 完全一致 |
| **launch()** | `launch(packageName)` | `launch(packageName)` | 完全一致 |
| **currentPackage()** | `currentPackage()` | `currentPackage()` | 完全一致 |
| **console.log** | `console.log()` | `console.log()` | 完全一致 |
| **require/module.exports** | `require('app/dy/Common.js')` | `require('./Common.js')` | 完全一致 |
| **auto.waitFor()** | (无需调用，自动启动) | `auto.waitFor()` | AutoX.js 需手动等待 |

### 2.2 需要重命名的 API（全局替换即可）

| DeekeScript | AutoX.js | 替换方式 | 影响范围 |
|-------------|----------|----------|----------|
| `Gesture.click(x, y)` | `click(x, y)` | 全局替换 | ~30 处 |
| `Gesture.swipe(...)` | `swipe(...)` | 全局替换 | ~20 处 |
| `Gesture.back()` | `back()` | 全局替换 | ~20 处 |
| `Gesture.home()` | `home()` | 全局替换 | ~5 处 |
| `Device.width()` | `device.width` | 方法→属性 | ~100+ 处 |
| `Device.height()` | `device.height` | 方法→属性 | ~100+ 处 |
| `Device.brand()` | `device.brand` | 方法→属性 | ~5 处 |
| `Device.model()` | `device.model` | 方法→属性 | ~5 处 |
| `System.sleep(ms)` | `sleep(ms)` | 全局替换 | ~50 处 |
| `System.toast(text)` | `toast(text)` | 全局替换 | ~10 处 |
| `System.currentActivity()` | `currentActivity()` | 全局替换 | ~5 处 |
| `System.currentPackage()` | `currentPackage()` | 全局替换 | ~10 处 |
| `Log.log(...)` | `log(...)` 或 `console.log(...)` | 全局替换 | ~200+ 处 |
| `App.launch(pkg)` | `launch(pkg)` | 全局替换 | ~10 处 |
| `App.currentPackageName()` | `currentPackage()` | 全局替换 | ~20 处 |

### 2.3 DeekeScript 独有 API（需要适配器实现）

| API | 用途 | 替换方案 | 复杂度 |
|-----|------|----------|--------|
| **FloatDialogs.toast(msg)** | 后台吐司消息 | `toast(msg)` | 低 |
| **FloatDialogs.show(title, content)** | 悬浮窗弹窗 | `dialogs.alert(content, {title})` | 低 |
| **FloatDialogs.closeAll()** | 关闭所有悬浮窗 | 无直接对应，可忽略 | 低 |
| **Storage.get/put/getBoolean/...** | 类型化存储 | `storages.create(name).get/put()` | 中 |
| **Storage.getArray(key)** | 数组存储 | `store.get(key) \|\| []` | 低 |
| **Storage.getObj(key)** | 对象存储 | `store.get(key) \|\| {}` | 低 |
| **Storage.putDouble(key, val)** | 双精度值 | `store.put(key, val)` | 低 |
| **Storage.putObj(key, obj)** | 对象存储 | `store.put(key, obj)` | 低 |
| **Storage.putArray(key, arr)** | 数组存储 | `store.put(key, arr)` | 低 |
| **Storage.putBoolean(key, val)** | 布尔值 | `store.put(key, val)` | 低 |
| **Encrypt.md5(str)** | MD5 加密 | `crypto.createHash('md5')...` | 低 |
| **Encrypt.sha1(str)** | SHA1 加密 | `crypto.createHash('sha1')...` | 低 |
| **Encrypt.sha256(str)** | SHA256 加密 | `crypto.createHash('sha256')...` | 低 |
| **Encrypt.base64Encode(str)** | Base64 编码 | `crypto.encodeBase64(str)` | 低 |
| **System.setAccessibilityMode(mode)** | 快速模式切换 | AutoX.js 无此功能 | 忽略 |
| **App.backApp()** | 返回到上一个App | `back()` | 低 |
| **Device.getToken()** | DeekeScript 设备卡密 | 不需要 | 忽略 |
| **Device.getUuid()** | 设备唯一标识 | `device.getAndroidId()` | 低 |
| **DeekeScript.version()** | 引擎版本号 | `app.autojs.versionName` | 低 |

---

## 3. 迁移架构设计

### 3.1 整体方案：适配器层

采用 **adapter 适配器模式**，在 `common/` 目录下创建适配层文件，将 DeekeScript 的全局 API 映射到 AutoX.js 的等价实现。

```
ad-deeke/
├── common/
│   ├── adapter.js      ← 新增：全局 API 适配层
│   ├── storage.js      ← 修改：使用 AutoX.js storages API
│   └── ...             ← 其余文件无需修改
├── app/
│   ├── dy/             ← 抖音模块（第一批迁移）
│   ├── ks/             ← 快手模块
│   ├── xhs/            ← 小红书模块
│   └── wx/             ← 微信模块
└── tasks/              ← 任务脚本（自动兼容）
```

### 3.2 适配器设计

#### 3.2.1 `common/adapter.js` - 全局 API 适配

```javascript
// common/adapter.js
// 在脚本入口处 require 一次即可

'auto';
auto.waitFor();

// 1. 全局函数替换（DeekeScript → AutoX.js）
global.Gesture = {
    click: (x, y) => click(x, y),
    swipe: (x1, y1, x2, y2, duration) => swipe(x1, y1, x2, y2, duration),
    back: () => back(),
    home: () => home(),
    longClick: (x, y) => longClick(x, y),
    press: (x, y, duration) => press(x, y, duration),
    recents: () => recents(),
};

global.Device = {
    width: () => device.width,
    height: () => device.height,
    brand: () => device.brand,
    model: () => device.model,
    androidVersion: () => device.release,
    sdkInt: () => device.sdkInt,
};

global.System = {
    sleep: (ms) => sleep(ms),
    toast: (text) => toast(text),
    toastLong: (text) => toast(text),
    currentActivity: () => currentActivity(),
    currentPackage: () => currentPackage(),
    setClip: (text) => setClip(text),
    getClip: () => getClip(),
    exit: () => exit(),
    setKeepScreenOn: (on) => device.keepScreenOn(on),
};

global.Log = {
    log: (...args) => console.log(...args),
};

global.App = {
    launch: (pkg) => launch(pkg),
    currentPackageName: () => currentPackage(),
    backApp: () => back(),
};

global.FloatDialogs = {
    toast: (msg) => toast(msg),
    toastLong: (msg) => toast(msg),
    show: (titleOrContent, content) => {
        if (content === undefined) {
            dialogs.alert(titleOrContent);
        } else {
            dialogs.alert(content, { title: titleOrContent });
        }
    },
    closeAll: () => {},
};

global.Encrypt = {
    md5: (input) => crypto.createHash('md5').update(input).digest('hex'),
    sha1: (input) => crypto.createHash('sha1').update(input).digest('hex'),
    sha256: (input) => crypto.createHash('sha256').update(input).digest('hex'),
    base64Encode: (input) => crypto.encodeBase64(input),
    base64Decode: (input) => crypto.decodeBase64(input),
};
```

#### 3.2.2 `common/storage.js` - 存储层适配

当前使用 DeekeScript 的 `Storage.get/put/getArray/getObj` 等类型化 API。
AutoX.js 的 `storages` 模块使用 `storages.create(name)` 创建实例，`get/put` 方法支持 JSON 序列化。

**改造方案**：修改 `common/storage.js` 为 AutoX.js 存储实现：

```javascript
// common/storage.js（AutoX.js 版本）
const STORE_NAME = 'ad_deeke';
const store = storages.create(STORE_NAME);

let storage = {
    getToken() {
        return store.get('token');
    },

    getPackage() {
        return store.get('package');
    },

    getMachineType() {
        return 1;
    },

    getSpeech() {
        let data = store.get('deekeScript:speech:default');
        if (!data) return [];
        return data && data.speechLists;
    },

    getTask() {
        let data = store.get('task');
        return data || [];
    },

    removeTaskDetail(i) {
        let data = this.getTaskDetail();
        if (data.length === 0) return true;
        data.splice(i, 1);
        store.put('taskDetail', data);
    },

    addTaskDetail(item) {
        let data = this.getTaskDetail();
        data.push(item);
        store.put('taskDetail', data);
        return data;
    },

    getTaskDetail(taskIndex) {
        let data = store.get('taskDetail');
        if (!data || data.length === 0) return [];
        if (taskIndex) {
            for (let i in data) {
                if (data[i].taskIndex === taskIndex) {
                    return data[i];
                }
            }
            return {};
        }
        return data;
    },

    getMobileStopType() {
        return store.get('mobileStopType');
    },

    get(key, type) {
        if (type == undefined) type = 'string';
        return store.get(key);
    },

    getArray(key) {
        return store.get(key) || [];
    },

    set(key, value) {
        store.put(key, value);
        return true;
    },
};

module.exports = storage;
```

### 3.3 不需要迁移的 API

| API | 原因 |
|-----|------|
| `System.setAccessibilityMode(mode)` | AutoX.js 不支持快速模式，不影响功能 |
| `Device.getToken()` | DeekeScript 商业平台设备标识，开源不需要 |
| `System.AiSpeechToken()` | DeekeScript 智能话术，非核心 |
| `System.generateWindowElements()` | 调试功能，非核心 |
| `System.getDataFrom()` | 外部数据接口，非核心 |
| `System.setTimeWindowShow()` | 悬浮窗控制，非核心 |

---

## 4. 迁移步骤

### 阶段一：基础适配（约 2-3 小时）

1. **创建 `common/adapter.js`** - 全局 API 适配层
2. **重写 `common/storage.js`** - 使用 AutoX.js `storages` API
3. **创建入口脚本**：
   ```javascript
   'auto';
   require('./common/adapter.js');
   require('./app/iDy.js');
   ```

### 阶段二：全局替换（约 1 小时）

| 查找 | 替换 |
|------|------|
| `Gesture.click(` | `click(` |
| `Gesture.swipe(` | `swipe(` |
| `Gesture.back()` | `back()` |
| `Gesture.home()` | `home()` |
| `Device.width()` | `device.width` |
| `Device.height()` | `device.height` |
| `System.sleep(` | `sleep(` |
| `System.toast(` | `toast(` |
| `System.currentActivity()` | `currentActivity()` |
| `System.currentPackage()` | `currentPackage()` |
| `Log.log(` | `console.log(` |
| `App.launch(` | `launch(` |
| `App.currentPackageName()` | `currentPackage()` |
| `App.backApp()` | `back()` |
| `FloatDialogs.toast(` | `toast(` |

### 阶段三：抖音模块验证（约 2-3 小时）

1. 安装 AutoX.js App
2. 导入项目文件
3. 运行抖音模块核心功能
4. 修复运行中遇到的问题

### 阶段四：其他模块迁移（按需）

快手、小红书、微信模块按相同模式迁移。

---

## 5. 风险评估

| 风险 | 影响 | 概率 | 缓解措施 |
|------|------|------|----------|
| UiSelector 行为差异 | 中 | 低 | 两框架同源，API 设计相同 |
| 手势执行差异 | 低 | 低 | click/swipe 行为基本一致 |
| 存储数据迁移 | 低 | 中 | 首次运行数据为空，需重新配置 |
| 悬浮窗兼容 | 低 | 低 | 非核心，可用 toast 替代 |
| AutoX.js 版本差异 | 低 | 低 | 使用最新稳定版 |

---

## 6. AutoX.js 使用手册

### 6.1 安装

1. 从 GitHub 下载 AutoX.js 最新 Release APK（https://github.com/wilinz/AutoX/releases）
2. 安装到 Android 设备
3. 授予无障碍服务权限

### 6.2 导入脚本

1. 将项目文件拷贝到 `/sdcard/脚本/` 目录（AutoX.js 默认脚本目录）
2. 在 AutoX.js App 中打开对应文件
3. 点击运行即可

### 6.3 AutoX.js 核心 API 速查

```javascript
// 脚本开头声明自动模式
'auto';

// 等待无障碍服务启动
auto.waitFor();

// === 控件选择 ===
let tag = UiSelector().text('首页').findOne();
let tags = UiSelector().textContains('抖音').find();
let visible = UiSelector().id('avatar').isVisibleToUser(true).findOne();

// === 控件操作 ===
tag.click();
tag.setText('输入内容');
tag.text();
tag.desc();
tag.bounds(); // Rect { left, top, right, bottom, width(), height() }

// === 手势 ===
click(x, y);
swipe(x1, y1, x2, y2, duration);
back();
home();
recents();

// === 设备信息 ===
device.width;        // 屏幕宽度
device.height;       // 屏幕高度
device.brand;
device.model;
device.release;      // Android 版本
device.sdkInt;       // SDK 版本

// === 应用 ===
launch('com.ss.android.ugc.aweme');
currentPackage();
currentActivity();

// === 休眠 ===
sleep(1000); // 毫秒

// === 日志 ===
log('普通日志');
console.log('控制台日志');
toast('吐司消息');

// === 存储 ===
const store = storages.create('my_store_name');
store.put('key', 'value');
store.get('key'); // 返回 'value'
store.get('key', 'default'); // 带默认值
store.remove('key');

// === 加密 ===
const crypto = require('crypto');
let md5 = crypto.createHash('md5').update('text').digest('hex');

// === 文件 ===
files.exists('/sdcard/脚本/test.js');
files.read('/sdcard/脚本/config.json');
files.write('/sdcard/脚本/output.txt', '内容');

// === HTTP ===
let res = http.get('https://api.example.com');
let body = res.body.string();

// === 线程 ===
threads.start(function() {
    // 后台线程代码
});
```

### 6.4 注意事项

1. **脚本模式**：每个脚本开头需要 `'auto';` 声明自动模式
2. **无障碍等待**：使用 `auto.waitFor()` 等待无障碍服务就绪
3. **模块路径**：`require()` 使用相对路径，如 `require('./Common.js')`
4. **存储实例**：`storages.create()` 的 name 参数是存储实例名，不同实例数据隔离
5. **权限要求**：
   - 无障碍服务（必须）
   - 悬浮窗权限（可选，用于后台提示）
   - 存储权限（读写脚本文件）

---

## 7. 总结

| 指标 | 数值 |
|------|------|
| 需要重命名的 API 调用 | ~500 处 |
| 需要适配器实现的 API | ~15 个 |
| 需要修改的文件 | ~5 个（adapter.js + storage.js + 全局替换） |
| 不需要修改的文件 | ~100 个（业务逻辑文件） |
| 预计工作量 | 1 天（抖音模块） |
| 风险等级 | 低 |

**推荐迁移顺序**：
`common/adapter.js` → `common/storage.js` → `app/dy/Common.js` → `app/dy/Index.js` → `app/dy/Video.js` → `app/dy/Comment.js` → `app/dy/User.js` → `app/iDy.js`
