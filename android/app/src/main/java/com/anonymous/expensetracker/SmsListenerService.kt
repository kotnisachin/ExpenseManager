package com.anonymous.expensetracker

import android.content.Intent
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig

class SmsListenerService : HeadlessJsTaskService() {
    override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
        val extras = intent?.extras ?: return null

        val params = Arguments.fromBundle(extras)
        return HeadlessJsTaskConfig(
            "SmsListener",
            params,
            5000,
            true
        )
    }
}
