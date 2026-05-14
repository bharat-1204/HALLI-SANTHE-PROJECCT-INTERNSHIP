package com.hallisanthe.marketplace.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import coil.compose.AsyncImage
import com.hallisanthe.marketplace.data.Product
import com.google.firebase.firestore.FirebaseFirestore

@Composable
fun ProductDetailScreen(navController: NavController, productId: String?) {
    var product by remember { mutableStateOf<Product?>(null) }
    var showAvailabilityMsg by remember { mutableStateOf(false) }

    LaunchedEffect(productId) {
        productId?.let {
            FirebaseFirestore.getInstance().collection("products").document(it).get()
                .addOnSuccessListener { doc ->
                    product = doc.toObject(Product::class.java)
                }
        }
    }

    product?.let { p ->
        Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
            AsyncImage(model = p.imageUrl, contentDescription = null, modifier = Modifier.fillMaxWidth().height(300.dp))
            Text(p.name, style = MaterialTheme.typography.headlineLarge)
            Text("₹${p.price}", style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.primary)
            Text("Category: ${p.category}", style = MaterialTheme.typography.bodyLarge)
            Text("By: ${p.artisanName}", style = MaterialTheme.typography.bodyMedium)
            
            Spacer(modifier = Modifier.height(32.dp))
            
            Button(onClick = { showAvailabilityMsg = true }, modifier = Modifier.fillMaxWidth()) {
                Text("Check Availability")
            }

            if (showAvailabilityMsg) {
                AlertDialog(
                    onDismissRequest = { showAvailabilityMsg = false },
                    title = { Text("Availability") },
                    text = { Text("Searching for items in your local area...") },
                    confirmButton = { TextButton(onClick = { showAvailabilityMsg = false }) { Text("OK") } }
                )
            }
        }
    }
}
