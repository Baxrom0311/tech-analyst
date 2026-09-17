#!/usr/bin/env python3
"""
RealTeach AI - INMO Air 3 Smart Glasses Flow & Emulator Test Suite
==================================================================
Ushbu skript INMO Air 3 aqlli ko'zoynaklari (Android 14, API 34) va backend o'rtasidagi
barcha apparat-dasturiy oqimlarni to'liq tekshirish va simulyatsiya qilish uchun mo'ljallangan:

1. Gaze-Activated Peek Mode (Peek active / Audience gaze)
2. Talaba Kognitiv Kartochkasi ("Xotira Superkuchi" - Student Context Chip)
3. Auditoriya Fazoviy Issiqlik Xaritasi (6 sektorli FL, FC, FR, BL, BC, BR)
4. Biofeedback Stress Guard (Vokal zo'riqish, WPM tahlili va 0x03 Whisper Audio)
5. 16kHz PCM Audio Uplink (0x01) va Davriy Kamera Kadrlari Uplink (0x02)
6. Apparat va Sensor Boshqaruvi (Slaydlar, Rejim almashtirish, Heatmap yangilanishi)

Foydalanish:
  python3 test_glasses_flow.py --self-test      # O'rnatilgan mock server va client orqali to'liq avtomat sinov
  python3 test_glasses_flow.py --server         # Android ilovasi ulanishi uchun Mock Glasses Gateway (ws://0.0.0.0:4000)
  python3 test_glasses_flow.py --client         # Ishlab turgan haqiqiy serverga ulanuvchi ko'zoynak simulyatori
"""

import asyncio
import json
import struct
import sys
import time
import argparse
import websockets

DEFAULT_PORT = 4000
DEFAULT_URL = f"ws://127.0.0.1:{DEFAULT_PORT}/glasses/stream"
SESSION_ID = "test-session-inmo-34"
JWT_TOKEN = "dev-inmo-air3-token"


# ==============================================================================
# 1. INMO AIR 3 MOCK GATEWAY SERVER
# ==============================================================================
class MockGlassesGatewayServer:
    def __init__(self, host="0.0.0.0", port=DEFAULT_PORT):
        self.host = host
        self.port = port
        self.server = None
        self.active_clients = set()
        self.current_step = 1
        self.classroom_mode = "STEALTH_COPILOT"
        self.peek_active = True
        self.student_card_active = False
        self.stress_active = False
        self.heatmap_variant = 0

    def generate_hud_payload(self):
        steps = [
            ("1/4 Kirish & Takrorlash", "Ikkilik daraxt qidiruv kamchiligini eslating", ["Ikkilik daraxt", "Qidiruv"]),
            ("2/4 B-Daraxtlar Tuzilishi", "Balanslash va disk bloklari mantiqini ayting", ["Balanslash", "Disk bloklari", "O(log N)"]),
            ("3/4 Amaliy Misollar & Kod", "Tugun bo‘linishi (split) algoritmini ko‘rsating", ["Insert", "Split Node", "Order M"]),
            ("4/4 Xulosa & Savol-javob", "Talabalarga xotira samaradorligi bo‘yicha savol bering", ["Xotira optimallash", "Savol-javob"]),
        ]
        step_info = steps[min(self.current_step - 1, len(steps) - 1)]

        heatmap_presets = [
            {
                "sectors": [
                    {"code": "FL", "nameUz": "Old-Chap", "engagementScore": 85, "status": "FOCUSED"},
                    {"code": "FC", "nameUz": "Old-Markaz", "engagementScore": 92, "status": "FOCUSED"},
                    {"code": "FR", "nameUz": "Old-O‘ng", "engagementScore": 78, "status": "FOCUSED"},
                    {"code": "BL", "nameUz": "Orqa-Chap", "engagementScore": 64, "status": "NEUTRAL"},
                    {"code": "BC", "nameUz": "Orqa-Markaz", "engagementScore": 72, "status": "FOCUSED"},
                    {"code": "BR", "nameUz": "Orqa-O‘ng", "engagementScore": 38, "status": "BORED"},
                ],
                "recommendation": "Orqa-O‘ng sektorga savol yo‘llang yoki yaqinroq boring"
            },
            {
                "sectors": [
                    {"code": "FL", "nameUz": "Old-Chap", "engagementScore": 95, "status": "FOCUSED"},
                    {"code": "FC", "nameUz": "Old-Markaz", "engagementScore": 92, "status": "FOCUSED"},
                    {"code": "FR", "nameUz": "Old-O‘ng", "engagementScore": 90, "status": "FOCUSED"},
                    {"code": "BL", "nameUz": "Orqa-Chap", "engagementScore": 84, "status": "FOCUSED"},
                    {"code": "BC", "nameUz": "Orqa-Markaz", "engagementScore": 88, "status": "FOCUSED"},
                    {"code": "BR", "nameUz": "Orqa-O‘ng", "engagementScore": 80, "status": "FOCUSED"},
                ],
                "recommendation": "Barcha sektorlar a‘lo faollikda! Yangi tushunchaga o‘tish mumkin."
            },
            {
                "sectors": [
                    {"code": "FL", "nameUz": "Old-Chap", "engagementScore": 70, "status": "NEUTRAL"},
                    {"code": "FC", "nameUz": "Old-Markaz", "engagementScore": 65, "status": "NEUTRAL"},
                    {"code": "FR", "nameUz": "Old-O‘ng", "engagementScore": 60, "status": "NEUTRAL"},
                    {"code": "BL", "nameUz": "Orqa-Chap", "engagementScore": 42, "status": "BORED"},
                    {"code": "BC", "nameUz": "Orqa-Markaz", "engagementScore": 48, "status": "BORED"},
                    {"code": "BR", "nameUz": "Orqa-O‘ng", "engagementScore": 35, "status": "BORED"},
                ],
                "recommendation": "Orqa qatorlarda zerikish yuqori: Savol-javob yoki interaktiv keys o‘tkazing!"
            }
        ]

        student_card = None
        if self.student_card_active:
            student_card = {
                "studentId": "st-204",
                "fullName": "Javohir Aliyev",
                "group": "DI-21",
                "gpa": 3.85,
                "weakTopic": "Rekursiya va Disk Bloklari",
                "recommendedQuestion": "Ikkilik qidiruv va B-Daraxt daraxtlari o‘rtasidagi asosiy farq nima?",
                "confidenceScore": 0.96,
                "attendanceRate": 94
            }

        return {
            "event": "HUD_UPDATE",
            "currentStep": step_info[0],
            "elapsedMinutes": 18,
            "plannedMinutes": 45,
            "keywords": step_info[2],
            "slideNotes": step_info[1],
            "classroomMode": self.classroom_mode,
            "peekActive": self.peek_active,
            "audienceStatus": {
                "focusedPercent": 78.0,
                "boredPercent": 14.0,
                "confusedPercent": 8.0,
                "positivePercent": 25.0
            },
            "alert": "Auditoriyada zerikish sezildi: savol-javob o'tkazing" if self.current_step == 3 else None,
            "studentCard": student_card,
            "spatialHeatmap": heatmap_presets[self.heatmap_variant % len(heatmap_presets)],
            "biofeedback": {
                "isVocalStrain": self.stress_active,
                "wordsPerMinute": 178 if self.stress_active else 124,
                "stressLevel": "HIGH_STRAIN" if self.stress_active else "NORMAL",
                "whisperPrompt": "Chuqur nafas oling, ohangni yumshating" if self.stress_active else None
            }
        }

    async def handle_connection(self, websocket):
        self.active_clients.add(websocket)
        print(f"[SERVER] INMO Air 3 ulandi: {websocket.remote_address}")

        try:
            # Ulanishi bilanoq boshlang'ich HUD holatini yuborish
            await websocket.send(json.dumps(self.generate_hud_payload()))

            async for message in websocket:
                if isinstance(message, bytes):
                    # Binary Uplink: Audio (0x01) yoki Camera (0x02)
                    msg_type = message[0]
                    timestamp_ms = struct.unpack(">q", message[1:9])[0]
                    payload_len = len(message) - 9

                    if msg_type == 0x01:
                        print(f"[SERVER] 🎙️ Audio Chunk qabul qilindi: {payload_len} bayt, timestamp: {timestamp_ms}")
                    elif msg_type == 0x02:
                        print(f"[SERVER] 📷 Kamera Kadri qabul qilindi: {payload_len} bayt, timestamp: {timestamp_ms}")
                    else:
                        print(f"[SERVER] Noma'lum binary paket: 0x{msg_type:02x}")

                elif isinstance(message, str):
                    # JSON Control Events
                    data = json.loads(message)
                    event = data.get("event")
                    action = data.get("action")
                    print(f"[SERVER] 🎮 Nazorat hodisasi: action={action}, data={data}")

                    if action == "NEXT_SLIDE":
                        self.current_step = min(4, self.current_step + 1)
                    elif action == "PREV_SLIDE":
                        self.current_step = max(1, self.current_step - 1)
                    elif action == "TOGGLE_CLASSROOM_MODE":
                        self.classroom_mode = (
                            data.get("mode")
                            or ("OPEN_CLASSROOM" if self.classroom_mode == "STEALTH_COPILOT" else "STEALTH_COPILOT")
                        )
                    elif action == "TOGGLE_PEEK":
                        self.peek_active = data.get("peekActive", not self.peek_active)
                    elif action == "TOGGLE_STUDENT_CARD":
                        if "visible" in data:
                            self.student_card_active = data["visible"]
                        else:
                            self.student_card_active = not self.student_card_active
                    elif action == "SIMULATE_STRESS":
                        self.stress_active = data.get("strain", not self.stress_active)
                        # Agar stress yoqilsa, 0x03 Whisper Audio chunk yuborish
                        if self.stress_active:
                            whisper_pcm = b"\x03" + (b"\x00\x00" * 2400) # 100ms dummy 24kHz audio
                            await websocket.send(whisper_pcm)
                            print("[SERVER] 🔊 0x03 Whisper Audio downlink yuborildi!")
                    elif action == "CYCLE_HEATMAP":
                        self.heatmap_variant = data.get("variantIndex", self.heatmap_variant + 1)

                    # Barcha mijozlarga yangilangan HUD yuborish
                    await websocket.send(json.dumps(self.generate_hud_payload()))

        except websockets.exceptions.ConnectionClosed:
            print(f"[SERVER] INMO Air 3 uzildi: {websocket.remote_address}")
        finally:
            self.active_clients.remove(websocket)

    async def start(self):
        self.server = await websockets.serve(self.handle_connection, self.host, self.port)
        print(f"[SERVER] Mock Glasses Gateway ishga tushdi: ws://{self.host}:{self.port}/glasses/stream")

    async def stop(self):
        if self.server:
            self.server.close()
            await self.server.wait_closed()
            print("[SERVER] Mock Gateway to'xtatildi.")


# ==============================================================================
# 2. INMO AIR 3 CLIENT FLOW SIMULATOR & TESTER
# ==============================================================================
class GlassesFlowTester:
    def __init__(self, ws_url=DEFAULT_URL):
        self.ws_url = f"{ws_url}?token={JWT_TOKEN}&sessionId={SESSION_ID}"
        self.hud_states = []
        self.received_whispers = []

    async def run_full_suite(self):
        print(f"\n========================================================")
        print(f"🚀 INMO Air 3 Smart Glasses E2E Test Flow boshlandi")
        print(f"   Manzil: {self.ws_url}")
        print(f"========================================================\n")

        async with websockets.connect(self.ws_url) as ws:
            print("✅ 1. WebSocket ulanishi muvaffaqiyatli o'rnatildi.")

            # --- Test 1: Boshlang'ich HUD qabul qilish ---
            raw_initial = await asyncio.wait_for(ws.recv(), timeout=4.0)
            initial_hud = json.loads(raw_initial)
            assert initial_hud.get("event") == "HUD_UPDATE", "HUD_UPDATE kutilgan edi"
            assert "spatialHeatmap" in initial_hud, "spatialHeatmap mavjud emas"
            assert len(initial_hud["spatialHeatmap"]["sectors"]) == 6, "6 ta sektor bo'lishi kerak"
            print(f"✅ 2. Boshlang'ich HUD qabul qilindi: Reja={initial_hud['currentStep']}, Rejim={initial_hud['classroomMode']}")

            # --- Test 2: 16kHz PCM Audio Uplink (0x01) ---
            pcm_chunk = b"\x00\x05" * 640 # ~40ms 16kHz 16-bit mono audio
            timestamp = int(time.time() * 1000)
            audio_packet = b"\x01" + struct.pack(">q", timestamp) + pcm_chunk
            await ws.send(audio_packet)
            print(f"✅ 3. 16kHz Audio Frame (0x01) muvaffaqiyatli jo'natildi ({len(audio_packet)} bayt).")

            # --- Test 3: Camera WebP/JPEG Uplink (0x02) ---
            mock_frame = b"\xFF\xD8\xFF\xE0MockFramePayload\xFF\xD9"
            camera_packet = b"\x02" + struct.pack(">q", timestamp) + mock_frame
            await ws.send(camera_packet)
            print(f"✅ 4. Kamera Kadri (0x02) muvaffaqiyatli jo'natildi ({len(camera_packet)} bayt).")

            # --- Test 4: Gaze-Activated Peek Mode sinovi ---
            print("\n🔍 5. Gaze-Activated Peek Mode sinovi:")
            await ws.send(json.dumps({
                "event": "CONTROL_EVENT",
                "action": "TOGGLE_PEEK",
                "peekActive": False
            }))
            peek_hud = json.loads(await asyncio.wait_for(ws.recv(), timeout=3.0))
            assert peek_hud.get("peekActive") is False, "Peek rejimi o'chmadi"
            print(f"   👁️ Peek o'chirildi (Auditoriyaga qarayapti: shaffoflik rejimi)")

            await ws.send(json.dumps({
                "event": "CONTROL_EVENT",
                "action": "TOGGLE_PEEK",
                "peekActive": True
            }))
            peek_hud_on = json.loads(await asyncio.wait_for(ws.recv(), timeout=3.0))
            assert peek_hud_on.get("peekActive") is True, "Peek rejimi yoqilmadi"
            print(f"   👁️ Peek yoqildi (Nigoh ko'tarildi / sensor bosildi: HUD yorishdi)")

            # --- Test 5: Talaba Kognitiv Kartochkasi ("Xotira Superkuchi") ---
            print("\n🔍 6. Talaba Kognitiv Kartochkasi (Student Context Chip) sinovi:")
            await ws.send(json.dumps({
                "event": "CONTROL_EVENT",
                "action": "TOGGLE_STUDENT_CARD",
                "visible": True
            }))
            student_hud = json.loads(await asyncio.wait_for(ws.recv(), timeout=3.0))
            card = student_hud.get("studentCard")
            assert card is not None, "studentCard kelmadi"
            assert "fullName" in card and "weakTopic" in card and "recommendedQuestion" in card
            print(f"   👤 Talaba: {card['fullName']} ({card['group']}) | GPA: {card['gpa']}")
            print(f"   ⚠️ Zaif mavzu: {card['weakTopic']}")
            print(f"   💡 AI Savol Tavsiyasi: {card['recommendedQuestion']}")

            # --- Test 6: Biofeedback Stress Guard & 0x03 Whisper Downlink ---
            print("\n🔍 7. Biofeedback Stress Guard & Whisper Audio sinovi:")
            await ws.send(json.dumps({
                "event": "CONTROL_EVENT",
                "action": "SIMULATE_STRESS",
                "strain": True
            }))

            # Ikkita javob kelishi mumkin: HUD update va 0x03 binary audio
            received_stress_hud = False
            received_whisper_audio = False

            for _ in range(2):
                msg = await asyncio.wait_for(ws.recv(), timeout=3.0)
                if isinstance(msg, bytes):
                    if msg[0] == 0x03:
                        received_whisper_audio = True
                        print(f"   🔊 0x03 Whisper Audio Downlink qabul qilindi! ({len(msg)-1} bayt PCM)")
                elif isinstance(msg, str):
                    stress_hud = json.loads(msg)
                    bio = stress_hud.get("biofeedback", {})
                    if bio.get("isVocalStrain") is True:
                        received_stress_hud = True
                        print(f"   🧘 Vokal zo'riqish: WPM={bio.get('wordsPerMinute')}, Prompt='{bio.get('whisperPrompt')}'")

            assert received_stress_hud, "Stress Guard HUD signali kelmadi"
            assert received_whisper_audio, "0x03 Whisper audio kelmadi"

            # --- Test 7: Fazoviy Issiqlik Xaritasi (6 sektorli) ---
            print("\n🔍 8. Fazoviy Issiqlik Xaritasi (Spatial Heatmap) sinovi:")
            await ws.send(json.dumps({
                "event": "CONTROL_EVENT",
                "action": "CYCLE_HEATMAP",
                "variantIndex": 2
            }))
            heatmap_hud = json.loads(await asyncio.wait_for(ws.recv(), timeout=3.0))
            heatmap = heatmap_hud.get("spatialHeatmap", {})
            sectors = heatmap.get("sectors", [])
            assert len(sectors) == 6, f"6 ta sektor kutilgan edi, lekin {len(sectors)} keldi"
            print(f"   📍 Sektorlar soni: {len(sectors)}")
            for s in sectors:
                print(f"      - {s['nameUz']} ({s['code']}): {s['engagementScore']}% [{s['status']}]")
            print(f"   📍 Tavsiya: {heatmap.get('recommendation')}")

            # --- Test 8: Slayd o'tkazish va Rejim almashtirish ---
            print("\n🔍 9. Apparat Slayd va Rejim Boshqaruvi:")
            await ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "NEXT_SLIDE"}))
            slide_hud = json.loads(await asyncio.wait_for(ws.recv(), timeout=3.0))
            print(f"   ▶ Keyingi slayd: {slide_hud['currentStep']}")

            await ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "TOGGLE_CLASSROOM_MODE"}))
            mode_hud = json.loads(await asyncio.wait_for(ws.recv(), timeout=3.0))
            print(f"   🕶️ Rejim almashtirildi: {mode_hud['classroomMode']}")

        print("\n========================================================")
        print("🎉 BARCHA 9 TA FUNDAMENTAL TALAB VA SINOVLAR MUVAFFAQIYATLI O'TDI!")
        print("========================================================\n")
        return True


# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
async def main():
    parser = argparse.ArgumentParser(description="RealTeach INMO Air 3 Glasses Test Suite")
    parser.add_argument("--self-test", action="store_true", help="O'rnatilgan server va client orqali avtomat test")
    parser.add_argument("--server", action="store_true", help="Faqat Mock Serverni ishga tushirish (Android ulanishi uchun)")
    parser.add_argument("--client", action="store_true", help="Mavjud serverga ulanib sinash")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"Server porti (standart: {DEFAULT_PORT})")
    args = parser.parse_args()

    if args.self_test or (not args.server and not args.client):
        # 1. Avtomatlashtirilgan Self-Test
        server = MockGlassesGatewayServer(port=args.port)
        await server.start()
        try:
            tester = GlassesFlowTester(ws_url=f"ws://127.0.0.1:{args.port}/glasses/stream")
            success = await tester.run_full_suite()
            if not success:
                sys.exit(1)
        finally:
            await server.stop()

    elif args.server:
        # 2. Faqat server rejimida qoldirish
        server = MockGlassesGatewayServer(port=args.port)
        await server.start()
        print("[SERVER] Server ishlamoqda. To'xtatish uchun Ctrl+C bosing...")
        try:
            while True:
                await asyncio.sleep(3600)
        except KeyboardInterrupt:
            await server.stop()

    elif args.client:
        # 3. Faqat client rejimida ulanish
        tester = GlassesFlowTester(ws_url=f"ws://127.0.0.1:{args.port}/glasses/stream")
        await tester.run_full_suite()


if __name__ == "__main__":
    asyncio.run(main())
