package com.hallisanthe.marketplace

import android.app.Application
import com.google.firebase.FirebaseApp

class HalliSantheApp : Application() {
    override fun onCreate() {
        super.onCreate()
        FirebaseApp.initializeApp(this)
    }
}
