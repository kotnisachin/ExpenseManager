package com.anonymous.expensetracker

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.telephony.SmsMessage
import android.util.Log
import com.facebook.react.HeadlessJsTaskService

class SmsReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != "android.provider.Telephony.SMS_RECEIVED") {
            return
        }

        val extras = intent.extras ?: return
        val pdus = extras.get("pdus") as? Array<*> ?: return

        for (pdu in pdus) {
            val format = extras.getString("format")
            val smsMessage = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                SmsMessage.createFromPdu(pdu as ByteArray, format)
            } else {
                @Suppress("DEPRECATION")
                SmsMessage.createFromPdu(pdu as ByteArray)
            }

            val sender = smsMessage.displayOriginatingAddress ?: smsMessage.originatingAddress ?: ""
            val messageBody = smsMessage.displayMessageBody ?: smsMessage.messageBody ?: ""
            val timestamp = smsMessage.timestampMillis

            if (messageBody.isBlank()) {
                continue
            }

            try {
                val serviceIntent = Intent(context, SmsListenerService::class.java)
                serviceIntent.putExtra("sender", sender)
                serviceIntent.putExtra("message", messageBody)
                serviceIntent.putExtra("timestamp", timestamp)

                context.startService(serviceIntent)
                HeadlessJsTaskService.acquireWakeLockNow(context)
            } catch (error: Exception) {
                Log.e("ExpenseTracker", "Failed to start SmsListenerService", error)
            }
        }
    }
}
