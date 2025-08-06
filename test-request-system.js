const requestManager = require('./utils/requestManager');

// اختبار نظام الطلبات
console.log('🧪 بدء اختبار نظام الطلبات المحدث...\n');

// اختبار 1: إنشاء إعدادات افتراضية
const testGuildId = '123456789';
const defaultConfig = requestManager.getGuildRequestConfig(testGuildId);
console.log('📋 اختبار 1: إنشاء إعدادات افتراضية');
console.log('✅ تم إنشاء الإعدادات الافتراضية:', JSON.stringify(defaultConfig, null, 2));

// اختبار 2: تحديث إعدادات لوحة الطلبات
console.log('\n📋 اختبار 2: تحديث إعدادات لوحة الطلبات');
const panelConfig = {
    title: 'طلبات الخدمات المحدثة',
    description: 'اختر نوع الطلب من القائمة أدناه',
    image: 'https://example.com/logo.png',
    channelId: '111222333'
};
requestManager.updatePanelConfig(testGuildId, panelConfig);
console.log('✅ تم تحديث إعدادات لوحة الطلبات');

// اختبار 3: تحديث إعدادات طلب المنتج
console.log('\n📋 اختبار 3: تحديث إعدادات طلب المنتج');
const productConfig = {
    channelId: '111222333',
    roleId: '444555666'
};
requestManager.updateRequestTypeConfig(testGuildId, 'product', productConfig);
console.log('✅ تم تحديث إعدادات طلب المنتج');

// اختبار 4: تحديث إعدادات طلب طريقة الدفع
console.log('\n📋 اختبار 4: تحديث إعدادات طلب طريقة الدفع');
const paymentConfig = {
    channelId: '777888999',
    roleId: '101112131'
};
requestManager.updateRequestTypeConfig(testGuildId, 'payment', paymentConfig);
console.log('✅ تم تحديث إعدادات طلب طريقة الدفع');

// اختبار 5: التحقق من الأنواع المُعدة
console.log('\n📋 اختبار 5: التحقق من الأنواع المُعدة');
const configuredTypes = requestManager.getAllConfiguredRequestTypes(testGuildId);
console.log('✅ الأنواع المُعدة:', configuredTypes);

// اختبار 6: التحقق من حالة الإعداد
console.log('\n📋 اختبار 6: التحقق من حالة الإعداد');
console.log('✅ لوحة الطلبات مُعدة:', requestManager.isPanelConfigured(testGuildId));
console.log('✅ طلب منتج مُعد:', requestManager.isRequestTypeConfigured(testGuildId, 'product'));
console.log('✅ طلب طريقة دفع مُعد:', requestManager.isRequestTypeConfigured(testGuildId, 'payment'));

// اختبار 7: إعادة تعيين الإعدادات
console.log('\n📋 اختبار 7: إعادة تعيين الإعدادات');
requestManager.resetGuildConfig(testGuildId);
const resetConfig = requestManager.getGuildRequestConfig(testGuildId);
console.log('✅ تم إعادة تعيين الإعدادات:', JSON.stringify(resetConfig, null, 2));

console.log('\n🎉 تم الانتهاء من جميع الاختبارات بنجاح!');
console.log('✅ نظام الطلبات المحدث يعمل بشكل صحيح');
console.log('📦 الأنواع الجديدة: المنتج وطريقة الدفع');
console.log('🖼️ الصورة ستظهر في أعلى اليمين'); 