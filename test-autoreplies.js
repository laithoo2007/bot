const dataManager = require('./utils/dataManager');

// اختبار الردود التلقائية
function testAutoReplies() {
    const guildId = '1375492181921497098';
    
    console.log('=== اختبار الردود التلقائية ===');
    
    // الحصول على الردود
    const replies = dataManager.getAutoReplies(guildId);
    console.log('الردود المتاحة:', replies);
    
    // اختبار البحث
    const testMessages = [
        'السلام عليكم',
        'السلام عليكم ورحمة الله',
        'مرحبا',
        'أهلا وسهلا'
    ];
    
    testMessages.forEach(message => {
        const content = message.toLowerCase();
        console.log(`\nاختبار الرسالة: "${message}"`);
        console.log(`المحتوى (أحرف صغيرة): "${content}"`);
        
        for (const trigger in replies) {
            const triggerLower = trigger.toLowerCase();
            console.log(`فحص الكلمة: "${trigger}" (أحرف صغيرة: "${triggerLower}")`);
            
            if (content.includes(triggerLower)) {
                console.log(`✅ تطابق! الكلمة: "${trigger}", الرد: "${replies[trigger]}"`);
            } else {
                console.log(`❌ لا تطابق`);
            }
        }
    });
}

testAutoReplies(); 