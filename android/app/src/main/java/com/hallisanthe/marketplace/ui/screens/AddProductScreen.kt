package com.hallisanthe.marketplace.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import com.hallisanthe.marketplace.data.Product
import com.hallisanthe.marketplace.data.Repository
import kotlinx.coroutines.launch

@Composable
fun AddProductScreen(navController: NavController) {
    var name by remember { mutableStateOf("") }
    var price by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    val repository = Repository()

    Column(modifier = Modifier.padding(16.dp).fillMaxSize()) {
        Text("Add New Product", style = MaterialTheme.typography.headlineSmall)
        
        TextField(value = name, onValueChange = { name = it }, label = { Text("Product Name") }, modifier = Modifier.fillMaxWidth())
        TextField(value = price, onValueChange = { price = it }, label = { Text("Price (₹)") }, modifier = Modifier.fillMaxWidth())
        TextField(value = category, onValueChange = { category = it }, label = { Text("Category") }, modifier = Modifier.fillMaxWidth())
        
        Spacer(modifier = Modifier.weight(1f))
        
        Button(
            onClick = {
                scope.launch {
                    val success = repository.addProduct(
                        Product(name = name, price = price.toDoubleOrNull() ?: 0.0, category = category),
                        android.net.Uri.EMPTY // Mock image selection for now
                    )
                    if (success) navController.popBackStack()
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Add Product")
        }
    }
}
