package uz.realteach.glasses.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.realteach.glasses.network.HudUpdateState

/**
 * RealTeach INMO Air 3 High-Contrast Waveguide HUD Overlay
 * - Transparent background
 * - Neon green & clear white typography
 * - Clean peripheral positioning
 */
@Composable
fun GlassHudOverlay(
    state: HudUpdateState,
    isConnected: Boolean,
    onToggleMode: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.25f)) // semi-transparent for optical waveguide
            .padding(16.dp)
    ) {
        // --- TOP BAR: Progress & Time & Connection ---
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.TopCenter),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "REJA: ${state.currentStep}",
                    color = Color(0xFF00FF66), // Neon green
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.width(16.dp))
                Text(
                    text = "⏱️ ${state.elapsedMinutes}/${state.plannedMinutes} daq",
                    color = Color.White,
                    fontSize = 16.sp
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                val modeLabel = if (state.classroomMode == "STEALTH_COPILOT") "🕶️ MAXFIY COPILOT" else "📢 OCHIQ DARS"
                Text(
                    text = modeLabel,
                    color = if (state.classroomMode == "STEALTH_COPILOT") Color(0xFF00E5FF) else Color(0xFFFFD700),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(modifier = Modifier.width(12.dp))
                Text(
                    text = if (isConnected) "● LIVE" else "○ OFFLINE",
                    color = if (isConnected) Color.Red else Color.Gray,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        // --- CENTER AREA: Keywords & Slide Notes ---
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.Center)
                .padding(vertical = 24.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            // Left: Key Concepts / Keywords
            Column(
                modifier = Modifier
                    .weight(1f)
                    .padding(end = 16.dp)
            ) {
                Text(
                    text = "🔑 KALIT ATAMALAR:",
                    color = Color(0xFFB0BEC5),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(4.dp))
                state.keywords.forEach { keyword ->
                    Text(
                        text = "• $keyword",
                        color = Color.White,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }

            // Right: Slide Companion / Cheat sheet
            state.slideNotes?.let { note ->
                Column(
                    modifier = Modifier
                        .weight(1.2f)
                        .background(Color(0xFF1E1E1E).copy(alpha = 0.7f), RoundedCornerShape(8.dp))
                        .border(1.dp, Color(0xFF00FF66).copy(alpha = 0.5f), RoundedCornerShape(8.dp))
                        .padding(12.dp)
                ) {
                    Text(
                        text = "💡 SLAYD ESLATMASI:",
                        color = Color(0xFFFFD54F),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = note,
                        color = Color.White,
                        fontSize = 15.sp,
                        lineHeight = 20.sp
                    )
                }
            }
        }

        // --- BOTTOM BAR: Audience Status & Real-time Alerts ---
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
        ) {
            // Alert whisper if present
            state.alert?.let { alertText ->
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFFD32F2F).copy(alpha = 0.85f), RoundedCornerShape(6.dp))
                        .padding(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Text(
                        text = alertText,
                        color = Color.White,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
            }

            // Audience status row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "AUDITORIYA: 🟢 ${state.audienceStatus.focusedPercent.toInt()}% Diqqat  |  🟡 ${state.audienceStatus.boredPercent.toInt()}% Zerikish  |  ❓ ${state.audienceStatus.confusedPercent.toInt()}% Tushunmadi",
                    color = Color(0xFFE0E0E0),
                    fontSize = 14.sp
                )
                Text(
                    text = "[Tap to Switch Mode]",
                    color = Color(0xFF9E9E9E),
                    fontSize = 12.sp
                )
            }
        }
    }
}
