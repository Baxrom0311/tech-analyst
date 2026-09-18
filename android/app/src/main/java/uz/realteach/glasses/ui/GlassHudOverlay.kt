package uz.realteach.glasses.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.*
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.realteach.glasses.network.HeatmapSector
import uz.realteach.glasses.network.HudUpdateState
import uz.realteach.glasses.network.StudentCognitiveCard

/**
 * RealTeach INMO Air 3 High-Contrast Waveguide HUD Overlay
 * To'liq moslashtirilgan optik to'lqin o'tkazgich (Optical Waveguide Micro-OLED):
 * 1. Gaze-Activated Peek Mode (auditoriyaga qaraganda to'liq shaffof, nigoh ko'tarilganda yoki tapda silliq uyg'onish);
 * 2. Talaba Kognitiv Kartochkasi ("Xotira Superkuchi" - yuz fiksatsiyasida ism, GPA, zaif mavzu, mos savol);
 * 3. Auditoriya Fazoviy Issiqlik Xaritasi (6 sektorli 2x3 real-time faollik xaritasi va pedagogik tavsiya);
 * 4. Biofeedback Stress Guard (Vokal zo'riqish va nutq tezligi oshganda nafas oluvchi ko'k ramka va whisper ishorasi);
 * 5. Dinamik Dars Rejasi, Slayd Eslatmasi va Kalit Atamalar.
 */
@Composable
fun GlassHudOverlay(
    state: HudUpdateState,
    isConnected: Boolean,
    isPeekActive: Boolean = true,
    onTogglePeek: () -> Unit = {},
    onToggleMode: () -> Unit = {},
    onNextSlide: () -> Unit = {},
    onPrevSlide: () -> Unit = {},
    onToggleStudentCard: () -> Unit = {},
    onToggleStress: () -> Unit = {}
) {
    // Silliq Peek animatsiyasi: o'qituvchi markazga (auditoriyaga) qaraganda 100% to'liq shaffof (Micro-OLED piksellari o'chadi)
    val animatedHudAlpha by animateFloatAsState(
        targetValue = if (isPeekActive) 1f else 0.0f,
        animationSpec = tween(durationMillis = 250, easing = FastOutSlowInEasing),
        label = "hudPeekAlpha"
    )

    // Biofeedback Stress Guard: Tinchlantiruvchi nafas olish (breathing) pulsatsiyasi
    val infiniteTransition = rememberInfiniteTransition(label = "stressBreathing")
    val stressPulseAlpha by infiniteTransition.animateFloat(
        initialValue = 0.35f,
        targetValue = 0.95f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "stressPulse"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Transparent)
            .clickable { onTogglePeek() }
    ) {
        // --- 1. BIOFEEDBACK STRESS GUARD: TINCHLANTIRUVCHI KO'K RAMKA ---
        if (state.biofeedback.isVocalStrain || state.biofeedback.stressLevel == "HIGH_STRAIN") {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .border(
                        width = 4.dp,
                        color = Color(0xFF00E5FF).copy(alpha = stressPulseAlpha),
                        shape = RoundedCornerShape(12.dp)
                    )
            )
        }

        // --- 2. ASOSIY HUD KONTENTI (PEEK ALFA ANIMATSIYASI BILAN) ---
        Box(
            modifier = Modifier
                .fillMaxSize()
                .alpha(animatedHudAlpha)
                .padding(14.dp)
        ) {
            // === TOP BAR: Reja, Dars Vaqti, Rejim, Nigoh va Aloqa Holati ===
            TopStatusBar(
                state = state,
                isConnected = isConnected,
                isPeekActive = isPeekActive,
                onToggleMode = onToggleMode
            )

            // === BIOFEEDBACK WHISPER BANNER (Yuqorida, agar vokal zo'riqish bo'lsa) ===
            if (state.biofeedback.isVocalStrain || state.biofeedback.stressLevel == "HIGH_STRAIN") {
                BiofeedbackStressBanner(
                    wpm = state.biofeedback.wordsPerMinute,
                    prompt = state.biofeedback.whisperPrompt ?: "Chuqur nafas oling, ohangni yumshating",
                    pulseAlpha = stressPulseAlpha,
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 44.dp)
                )
            }

            // === CENTER ROW: Kalit So'zlar, Slayd Eslatmasi va Talaba Kartochkasi ===
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .align(Alignment.Center)
                    .padding(top = 40.dp, bottom = 80.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Chap: Kalit So'zlar (Keywords & Flash Prompts)
                Column(
                    modifier = Modifier
                        .weight(0.9f)
                        .padding(end = 12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .background(Color(0xFF00FF66), CircleShape)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "KALIT ATAMALAR",
                            color = Color(0xFF80D8FF),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            letterSpacing = 1.sp
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))

                    val keywords = if (state.keywords.isNotEmpty()) {
                        state.keywords
                    } else {
                        listOf("B-Daraxt", "Balanslash O(log N)", "Disk Bloklari")
                    }

                    keywords.forEach { keyword ->
                        Text(
                            text = "• $keyword",
                            color = Color.White,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier.padding(vertical = 2.dp)
                        )
                    }
                }

                // O'rtada yoki O'ngda: Slayd Eslatmasi (Cheat Sheet)
                state.slideNotes?.let { note ->
                    Card(
                        modifier = Modifier
                            .weight(1.1f)
                            .padding(horizontal = 8.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF141923).copy(alpha = 0.85f)),
                        shape = RoundedCornerShape(10.dp),
                        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF00FF66).copy(alpha = 0.6f))
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    text = "💡 SLAYD ESLATMASI",
                                    color = Color(0xFFFFD54F),
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = note,
                                color = Color.White,
                                fontSize = 14.sp,
                                lineHeight = 19.sp
                            )
                        }
                    }
                }

                // O'ng burchak: Talaba Kognitiv Kartochkasi (Student Context Chip)
                AnimatedVisibility(
                    visible = state.studentCard != null,
                    enter = fadeIn(tween(250)) + slideInVertically(tween(250)),
                    exit = fadeOut(tween(200)) + slideOutVertically(tween(200)),
                    modifier = Modifier.weight(1.2f)
                ) {
                    state.studentCard?.let { card ->
                        StudentCognitiveCardView(
                            card = card,
                            onDismiss = onToggleStudentCard
                        )
                    }
                }
            }

            // === BOTTOM AREA: Fazoviy Issiqlik Xaritasi va Ogohlantirishlar ===
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .align(Alignment.BottomCenter)
            ) {
                // Tezkor Pedagogik Ogohlantirish (Whisper Alert)
                state.alert?.let { alertText ->
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                brush = Brush.horizontalGradient(
                                    listOf(Color(0xFFD32F2F).copy(alpha = 0.9f), Color(0xFFC2185B).copy(alpha = 0.9f))
                                ),
                                shape = RoundedCornerShape(8.dp)
                            )
                            .border(1.dp, Color(0xFFFF8A80), RoundedCornerShape(8.dp))
                            .padding(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = "⚠️ $alertText",
                            color = Color.White,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                }

                // Auditoriya Fazoviy Issiqlik Xaritasi (6 sektorli ixcham grid)
                SpatialHeatmapWidget(
                    heatmapState = state.spatialHeatmap,
                    audience = state.audienceStatus
                )

                Spacer(modifier = Modifier.height(6.dp))

                // Boshqaruv / Yordamchi Status
                BottomControlStatusBar(
                    classroomMode = state.classroomMode,
                    isPeekActive = isPeekActive,
                    hasStudentCard = state.studentCard != null,
                    isStressActive = state.biofeedback.isVocalStrain
                )
            }
        }

        // --- 3. PEEK REJIMI O'CHIQ BO'LGANDAGI MINIMALIST NIGOH INDIKATORI ---
        if (!isPeekActive) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                contentAlignment = Alignment.TopEnd
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .background(Color.Black.copy(alpha = 0.45f), RoundedCornerShape(16.dp))
                        .border(1.dp, Color(0xFF00FF66).copy(alpha = 0.35f), RoundedCornerShape(16.dp))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(6.dp)
                            .background(Color(0xFF00FF66), CircleShape)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "👁️ PEEK UCHUN BOSING (G)",
                        color = Color(0xFFB0BEC5),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }
    }
}

/**
 * Top Status Bar: Reja, Dars Vaqti, Rejim, Nigoh va Aloqa
 */
@Composable
private fun TopStatusBar(
    state: HudUpdateState,
    isConnected: Boolean,
    isPeekActive: Boolean,
    onToggleMode: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Dars rejasi va vaqt
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .background(Color(0xFF00E676).copy(alpha = 0.2f), RoundedCornerShape(6.dp))
                    .border(1.dp, Color(0xFF00E676), RoundedCornerShape(6.dp))
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                Text(
                    text = "REJA: ${state.currentStep}",
                    color = Color(0xFF00FF66),
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.width(12.dp))

            Text(
                text = "⏱️ ${state.elapsedMinutes}/${state.plannedMinutes} daq",
                color = Color.White,
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold
            )

            if (state.heartRate.bpm > 0f) {
                Spacer(modifier = Modifier.width(10.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .clip(RoundedCornerShape(6.dp))
                        .background(Color(0xFF1E293B).copy(alpha = 0.8f))
                        .border(
                            1.dp,
                            if (state.heartRate.bpm > 105f) Color(0xFFFF5252) else Color(0xFF00E676),
                            RoundedCornerShape(6.dp)
                        )
                        .padding(horizontal = 6.dp, vertical = 3.dp)
                ) {
                    Text(
                        text = "❤️ ${state.heartRate.bpm.toInt()} BPM",
                        color = if (state.heartRate.bpm > 105f) Color(0xFFFF5252) else Color(0xFF69F0AE),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }

        // Rejim va Aloqa Holati
        Row(verticalAlignment = Alignment.CenterVertically) {
            val isStealth = state.classroomMode == "STEALTH_COPILOT"
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .background(if (isStealth) Color(0xFF01579B).copy(alpha = 0.7f) else Color(0xFFF57F17).copy(alpha = 0.7f))
                    .border(1.dp, if (isStealth) Color(0xFF00E5FF) else Color(0xFFFFD700), RoundedCornerShape(6.dp))
                    .clickable { onToggleMode() }
                    .padding(horizontal = 10.dp, vertical = 4.dp)
            ) {
                Text(
                    text = if (isStealth) "🕶️ MAXFIY COPILOT" else "📢 OCHIQ DARS",
                    color = if (isStealth) Color(0xFF00E5FF) else Color(0xFFFFD700),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.width(10.dp))

            // Peek Holati
            Text(
                text = if (isPeekActive) "👁️ PEEK" else "👁️ AUDIENCE",
                color = if (isPeekActive) Color(0xFF69F0AE) else Color.Gray,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.width(10.dp))

            // Jonli Aloqa (Live / Offline)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .background(if (isConnected) Color.Red else Color.Gray, CircleShape)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = if (isConnected) "LIVE" else "OFFLINE",
                    color = if (isConnected) Color(0xFFFF5252) else Color.Gray,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

/**
 * Biofeedback Stress Guard Whisper Banderoli
 */
@Composable
private fun BiofeedbackStressBanner(
    wpm: Int,
    prompt: String,
    pulseAlpha: Float,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth(0.85f)
            .border(1.5.dp, Color(0xFF00E5FF).copy(alpha = pulseAlpha), RoundedCornerShape(10.dp)),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF002244).copy(alpha = 0.92f)),
        shape = RoundedCornerShape(10.dp)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(text = "🧘", fontSize = 18.sp)
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text(
                        text = "VOKAL ZO'RIQISH: $prompt",
                        color = Color(0xFF80D8FF),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Joriy nutq tempi: $wpm WPM (Me'yor: 110-140 WPM)",
                        color = Color(0xFFB0BEC5),
                        fontSize = 11.sp
                    )
                }
            }
            Text(
                text = "STRESS GUARD",
                color = Color(0xFF00E5FF),
                fontSize = 10.sp,
                fontWeight = FontWeight.ExtraBold,
                fontFamily = FontFamily.Monospace
            )
        }
    }
}

/**
 * Talaba Kognitiv Kartochkasi (Student Context Chip - "Xotira Superkuchi")
 */
@Composable
private fun StudentCognitiveCardView(
    card: StudentCognitiveCard,
    onDismiss: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 8.dp)
            .border(1.2.dp, Color(0xFF00E5FF).copy(alpha = 0.8f), RoundedCornerShape(10.dp)),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF0A192F).copy(alpha = 0.92f)),
        shape = RoundedCornerShape(10.dp)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            // Sarlavha va Talaba ma'lumotlari
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(text = "👤", fontSize = 16.sp)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = card.fullName,
                        color = Color.White,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Text(
                    text = "${card.group} | GPA: ${card.gpa}",
                    color = Color(0xFF00FF66),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            // Zaif Mavzu (Kognitiv bo'shliq)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF37474F).copy(alpha = 0.7f), RoundedCornerShape(4.dp))
                    .padding(horizontal = 8.dp, vertical = 4.dp)
            ) {
                Text(
                    text = "⚠️ Zaif mavzu: ${card.weakTopic}",
                    color = Color(0xFFFFD54F),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            // Individual Tavsiya Etilgan Savol Maslahati
            Text(
                text = "💡 AI Maslahati (Savol):",
                color = Color(0xFF80D8FF),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = card.recommendedQuestion,
                color = Color.White,
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
                lineHeight = 17.sp
            )

            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Ishonchlilik: ${(card.confidenceScore * 100).toInt()}% • [F - Yashirish]",
                color = Color(0xFF90A4AE),
                fontSize = 10.sp,
                modifier = Modifier.align(Alignment.End)
            )
        }
    }
}

/**
 * Fazoviy Issiqlik Xaritasi (Spatial Heatmap Indicator - 6 Sektor)
 */
@Composable
private fun SpatialHeatmapWidget(
    heatmapState: uz.realteach.glasses.network.SpatialHeatmapState,
    audience: uz.realteach.glasses.network.AudienceStatusState
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF101726).copy(alpha = 0.85f)),
        shape = RoundedCornerShape(8.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF37474F))
    ) {
        Column(modifier = Modifier.padding(8.dp)) {
            // Umumiy metrikalar qatori
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "AUDITORIYA: 🟢 ${audience.focusedPercent.toInt()}% Diqqat | 🟡 ${audience.boredPercent.toInt()}% Zerikish | ❓ ${audience.confusedPercent.toInt()}% Noaniq",
                    color = Color.White,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "6-SEKTOR ISSIQLIK XARITASI",
                    color = Color(0xFF80D8FF),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            // 6 Sektorli 2x3 Grid
            val sectors = heatmapState.sectors
            val frontRow = sectors.filter { it.code.startsWith("F") }
            val backRow = sectors.filter { it.code.startsWith("B") }

            Column(modifier = Modifier.fillMaxWidth()) {
                // Front Row
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    frontRow.forEach { sector ->
                        SectorBadge(sector = sector, modifier = Modifier.weight(1f))
                    }
                }
                Spacer(modifier = Modifier.height(4.dp))
                // Back Row
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    backRow.forEach { sector ->
                        SectorBadge(sector = sector, modifier = Modifier.weight(1f))
                    }
                }
            }

            // Fazoviy Tavsiya
            heatmapState.recommendation?.let { rec ->
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "📍 Tavsiya: $rec",
                    color = Color(0xFFFFD54F),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}

/**
 * Individual Sektor Indikatori
 */
@Composable
private fun SectorBadge(sector: HeatmapSector, modifier: Modifier = Modifier) {
    val statusColor = when {
        sector.engagementScore >= 75 -> Color(0xFF00E676) // Yashil
        sector.engagementScore >= 55 -> Color(0xFFFFD54F) // Sariq
        else -> Color(0xFFFF5252) // Qizil
    }

    Box(
        modifier = modifier
            .background(statusColor.copy(alpha = 0.15f), RoundedCornerShape(4.dp))
            .border(1.dp, statusColor.copy(alpha = 0.6f), RoundedCornerShape(4.dp))
            .padding(vertical = 3.dp, horizontal = 4.dp),
        contentAlignment = Alignment.Center
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(6.dp)
                    .background(statusColor, CircleShape)
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = "${sector.nameUz}: ${sector.engagementScore}%",
                color = Color.White,
                fontSize = 11.sp,
                fontWeight = FontWeight.Medium
            )
        }
    }
}

/**
 * Bottom Control Status Bar (Qurilma / Klaviatura boshqaruv yordamchisi)
 */
@Composable
private fun BottomControlStatusBar(
    classroomMode: String,
    isPeekActive: Boolean,
    hasStudentCard: Boolean,
    isStressActive: Boolean
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "Boshqaruv: [▶ D-Pad: Slayd]  [↵ Enter: Rejim]  [␣/G: Peek]  [F: Talaba]  [S: Stress]",
            color = Color(0xFF90A4AE),
            fontSize = 10.sp,
            fontFamily = FontFamily.Monospace
        )

        Text(
            text = if (isPeekActive) "👁️ HUD ACTIVE" else "👁️ HUD PEEK",
            color = if (isPeekActive) Color(0xFF00FF66) else Color.Gray,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace
        )
    }
}
