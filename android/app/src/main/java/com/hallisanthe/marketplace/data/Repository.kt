package com.hallisanthe.marketplace.data

import android.net.Uri
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.storage.FirebaseStorage
import kotlinx.coroutines.tasks.await
import java.util.UUID

class Repository {
    private val auth = FirebaseAuth.getInstance()
    private val db = FirebaseFirestore.getInstance()
    private val storage = FirebaseStorage.getInstance()

    fun getCurrentUserId(): String? = auth.currentUser?.uid

    suspend fun getProducts(): List<Product> {
        return try {
            db.collection("products")
                .orderBy("createdAt")
                .get()
                .await()
                .toObjects(Product::class.java)
        } catch (e: Exception) {
            emptyList()
        }
    }

    suspend fun addProduct(product: Product, imageUri: Uri): Boolean {
        return try {
            val imageRef = storage.reference.child("products/${UUID.randomUUID()}")
            imageRef.putFile(imageUri).await()
            val downloadUrl = imageRef.downloadUrl.await().toString()
            
            val newProduct = product.copy(
                imageUrl = downloadUrl,
                artisanId = auth.currentUser?.uid ?: "",
                createdAt = com.google.firebase.Timestamp.now()
            )
            
            db.collection("products").add(newProduct).await()
            true
        } catch (e: Exception) {
            false
        }
    }

    suspend fun getUserProfile(uid: String): User? {
        return try {
            db.collection("users").document(uid).get().await().toObject(User::class.java)
        } catch (e: Exception) {
            null
        }
    }
}
