package com.hallisanthe.marketplace.data

import com.google.firebase.Timestamp

data class Product(
    val id: String = "",
    val name: String = "",
    val price: Double = 0.0,
    val category: String = "",
    val imageUrl: String = "",
    val artisanId: String = "",
    val artisanName: String = "",
    val createdAt: Timestamp = Timestamp.now()
)

data class User(
    val uid: String = "",
    val email: String = "",
    val role: String = "buyer", // "artisan" or "buyer"
    val name: String = ""
)
