package com.hallisanthe.marketplace.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val MarketOlive = Color(0xFF5A5A40)
val MarketTerracotta = Color(0xFFA0522D)
val MarketSaffron = Color(0xFFF4C430)
val MarketBg = Color(0xFFF5F5F0)

private val DarkColorScheme = darkColorScheme(
    primary = MarketSaffron,
    secondary = MarketOlive,
    tertiary = MarketTerracotta
)

private val LightColorScheme = lightColorScheme(
    primary = MarketOlive,
    secondary = MarketTerracotta,
    tertiary = MarketSaffron,
    background = MarketBg
)

@Composable
fun HalliSantheTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
