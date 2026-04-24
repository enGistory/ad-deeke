/**
 * AutoX.js v7 适配层 - 兼容 DeekeScript API
 * 在入口文件第一行 require，注入全局 API 映射。
 */

// ==========================================
// 1. 存储适配 (DeekeScript Storage → AutoX.js storages)
// ==========================================
var _autoxStorage = storages.create('ad-deeke');

global.Storage = {
    get: function (key) {
        return _autoxStorage.get(key, null);
    },
    put: function (key, value) {
        _autoxStorage.put(key, value);
    },
    getBoolean: function (key, def) {
        var v = _autoxStorage.get(key, def !== undefined ? def : false);
        return typeof v === 'boolean' ? v : !!v;
    },
    putBool: function (key, value) {
        _autoxStorage.put(key, !!value);
    },
    getInteger: function (key, def) {
        var v = _autoxStorage.get(key, def !== undefined ? def : 0);
        return typeof v === 'number' ? Math.floor(v) : parseInt(v) || 0;
    },
    putInteger: function (key, value) {
        _autoxStorage.put(key, parseInt(value) || 0);
    },
    getDouble: function (key, def) {
        var v = _autoxStorage.get(key, def !== undefined ? def : 0);
        return typeof v === 'number' ? v : parseFloat(v) || 0;
    },
    putDouble: function (key, value) {
        _autoxStorage.put(key, parseFloat(value) || 0);
    },
    getObject: function (key, def) {
        return _autoxStorage.get(key, def !== undefined ? def : null);
    },
    putObj: function (key, value) {
        _autoxStorage.put(key, value);
    },
    getArray: function (key, def) {
        var v = _autoxStorage.get(key, def !== undefined ? def : []);
        return Array.isArray(v) ? v : [];
    },
    putArray: function (key, value) {
        _autoxStorage.put(key, Array.isArray(value) ? value : []);
    },
    has: function (key) {
        return _autoxStorage.contains(key);
    },
    remove: function (key) {
        _autoxStorage.remove(key);
    },
    clear: function () {
        _autoxStorage.clear();
    },
    create: function (name) {
        return storages.create(name);
    },
};

// ==========================================
// 2. 日志适配 (DeekeScript Log → console)
// ==========================================
global.Log = {
    log: function () {
        console.log.apply(console, arguments);
    },
    error: function () {
        console.error.apply(console, arguments);
    },
    warn: function () {
        console.warn.apply(console, arguments);
    },
};

// ==========================================
// 3. 加密适配 (DeekeScript Encrypt → AutoX.js $crypto)
// ==========================================
global.Encrypt = {
    md5: function (str) {
        return $crypto.digest(str, 'MD5', { output: 'hex' });
    },
};

// ==========================================
// 4. 浮窗/Toast 适配 (DeekeScript FloatDialogs → AutoX.js toast/dialogs)
// ==========================================
global.FloatDialogs = {
    toast: function (msg) {
        toast(msg);
    },
    show: function (titleOrMsg, content) {
        if (content !== undefined) {
            dialogs.build({ title: titleOrMsg, content: content, positive: '确定' }).show();
        } else {
            dialogs.build({ title: '提示', content: titleOrMsg, positive: '确定' }).show();
        }
    },
};

// ==========================================
// 6. 全局 log 函数 (AutoX v6 没有全局 log()，只有 console.log)
// ==========================================
global.log = function () {
    console.log.apply(console, arguments);
};

// ==========================================
// 7. App 扩展 (DeekeScript 独有 API)
// ==========================================
// App.backApp() → 模拟：连续按 back 键直到回到脚本所在的 App
global.AppBackApp = function () {
    var targetPkg = context.getPackageName();
    var maxBack = 10;
    while (maxBack-- > 0 && currentPackage() !== targetPkg) {
        back();
        sleep(300);
    }
};

// ==========================================
// 5. System 适配 (DeekeScript System → AutoX.js)
// ==========================================
global.System = {
    toast: function (msg) {
        toast(msg);
    },
    exit: function () {
        exit();
    },
    setAccessibilityMode: function (mode) {
        if (mode === 'fast') {
            auto.setMode('fast');
        } else if (mode === '!fast' || mode === 'normal') {
            auto.setMode('normal');
        }
    },
    currentVersionName: function () {
        return app.versionName || '6.0.0';
    },
    currentVersionCode: function () {
        return app.versionCode || 600;
    },
    randomChoice: function (arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },
};
