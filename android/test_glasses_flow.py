#!/usr/bin/env python3
"""
RealTeach AI - INMO Air 3 Smart Glasses Flow Test Suite
======================================================
Ushbu skript INMO Air 3 aqlli ko'zoynaklari (Android 14, API 34) va backend
o'rtasidagi barcha apparat-dasturiy oqimlarni to'liq tekshirish va simulyatsiya
qilish uchun mo'ljallangan:

1. Gaze-Activated Peek Mode (Waveguide micro-OLED shaffoflik va yorishish)
2. Talaba Kognitiv Kartochkasi ("Xotira Superkuchi" - yuz orqali GPA, zaif mavzu, savol)
3. Auditoriya Fazoviy Issiqlik Xaritasi (6 sektorli FL, FC, FR, BL, BC, BR)
4. Biofeedback Stress Guard (Vokal zo'riqish, WPM tahlili va 0x03 Whisper Audio)
5. 16kHz PCM Audio Uplink (0x01) va Davriy Kamera Kadrlari Uplink (0x02)
6. Apparat va Sensor Boshqaruvi (Slaydlar, Rejim almashtirish, Heatmap yangilanishi)
7. Spontaneous Q&A Knowledge Whisper (Sensor uzoq bosilganda 1.5 soniyada ilmiy tezis)

Foydalanish:
  python3 test_glasses_flow.py --self-test      # Ko'zoynakning to'liq integratsion avtomat sinovi
  python3 test_glasses_flow.py --server         # Android ilovalari ulanishi uchun Gateway server
  python3 test_glasses_flow.py --client         # Ko'zoynak simulyatori
"""

import asyncio
import json
import struct
import sys
import time
import argparse
import urllib.parse
import websockets

DEFAULT_PORT = 4000
DEFAULT_URL = f"ws://127.0.0.1:{DEFAULT_PORT}/glasses/stream"
SESSION_ID = "test-session-inmo-34"
JWT_TOKEN = "dev-inmo-air3-token"


# ==============================================================================
# 1. INMO AIR 3 SMART GLASSES MOCK GATEWAY SERVER
# ==============================================================================
class MockGlassesGatewayServer:
    def __init__(self, host="0.0.0.0", port=DEFAULT_PORT):
        self.host = host
        self.port = port
        self.server = None
        self.glasses_clients = set()
        self.current_step = 1
        self.classroom_mode = "STEALTH_COPILOT"
        self.peek_active = True
        self.student_card_active = False
        self.stress_active = False
        self.heatmap_variant = 0
        self.last_alert = None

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
            "currentStepIndex": self.current_step,
            "totalSteps": 4,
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
            "alert": self.last_alert if self.last_alert is not None else ("Auditoriyada zerikish sezildi: savol-javob o'tkazing" if self.current_step == 3 else None),
            "studentCard": student_card,
            "spatialHeatmap": heatmap_presets[self.heatmap_variant % len(heatmap_presets)],
            "biofeedback": {
                "isVocalStrain": self.stress_active,
                "wordsPerMinute": 178 if self.stress_active else 124,
                "stressLevel": "HIGH_STRAIN" if self.stress_active else "NORMAL",
                "whisperPrompt": "Chuqur nafas oling, ohangni yumshating" if self.stress_active else None
            }
        }

    async def broadcast(self):
        hud_json = json.dumps(self.generate_hud_payload())
        for ws in list(self.glasses_clients):
            try:
                await ws.send(hud_json)
            except Exception:
                pass

    async def handle_connection(self, websocket):
        self.glasses_clients.add(websocket)
        print(f"[SERVER] 👓 INMO Air 3 Ko'zoynak ulandi: {websocket.remote_address}")
        await websocket.send(json.dumps(self.generate_hud_payload()))

        try:
            async for message in websocket:
                if isinstance(message, bytes):
                    # Binary Uplink
                    msg_type = message[0]
                    timestamp_ms = struct.unpack(">q", message[1:9])[0]
                    payload_len = len(message) - 9

                    if msg_type == 0x01:
                        print(f"[SERVER] 🎙️ Audio Chunk qabul qilindi: {payload_len} bayt, timestamp: {timestamp_ms}")
                    elif msg_type == 0x02:
                        print(f"[SERVER] 📷 Kamera Kadri qabul qilindi: {payload_len} bayt, timestamp: {timestamp_ms}")

                elif isinstance(message, str):
                    data = json.loads(message)
                    action = data.get("action")
                    print(f"[SERVER] 🎮 Nazorat hodisasi: action={action}")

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
                        self.student_card_active = data.get("visible", not self.student_card_active)
                    elif action == "SIMULATE_STRESS":
                        self.stress_active = data.get("strain", not self.stress_active)
                        if self.stress_active:
                            whisper_pcm = b"\x03" + (b"\x00\x00" * 2400) # 100ms dummy 24kHz audio
                            for g_ws in list(self.glasses_clients):
                                try:
                                    await g_ws.send(whisper_pcm)
                                except Exception:
                                    pass
                            print("[SERVER] 🔊 0x03 Whisper Audio ko'zoynakka yuborildi!")
                    elif action == "CYCLE_HEATMAP":
                        self.heatmap_variant = data.get("variantIndex", self.heatmap_variant + 1)
                    elif action == "REQUEST_QA_WHISPER":
                        self.last_alert = "💡 Q&A: B-daraxtlar O(log N) balandlikda qidiruvni taʼminlaydi"
                        hud_json = json.dumps(self.generate_hud_payload())
                        for g_ws in list(self.glasses_clients):
                            try:
                                await g_ws.send(hud_json)
                                await g_ws.send(b"\x03" + (b"\x00\x00" * 2400))
                            except Exception:
                                pass
                        continue
                    elif action == "DISMISS_ALERT":
                        self.last_alert = None
                        hud_json = json.dumps(self.generate_hud_payload())
                        for g_ws in list(self.glasses_clients):
                            try:
                                await g_ws.send(hud_json)
                            except Exception:
                                pass
                        continue

                    await self.broadcast()

        except websockets.exceptions.ConnectionClosed:
            print(f"[SERVER] Ko'zoynak uzildi: {websocket.remote_address}")
        finally:
            self.glasses_clients.discard(websocket)

    async def start(self):
        self.server = await websockets.serve(self.handle_connection, self.host, self.port)
        print(f"[SERVER] Mock Gateway ishga tushdi: ws://{self.host}:{self.port}/glasses/stream")

    async def stop(self):
        if self.server:
            self.server.close()
            await self.server.wait_closed()
            print("[SERVER] Mock Gateway to'xtatildi.")


# ==============================================================================
# 2. INMO AIR 3 INTEGRATED TEST RUNNER
# ==============================================================================
class InmoGlassesTester:
    def __init__(self, base_url=DEFAULT_URL):
        self.base_url = base_url

    async def run_full_suite(self):
        print(f"\n========================================================")
        print(f"🚀 RealTeach AI — INMO Air 3 Smart Glasses E2E Test Flow")
        print(f"   Manzil: {self.base_url}")
        print(f"========================================================\n")

        glasses_url = f"{self.base_url}?token={JWT_TOKEN}&sessionId={SESSION_ID}"

        async with websockets.connect(glasses_url) as g_ws:
            print("✅ 1. INMO Air 3 Ko'zoynak muvaffaqiyatli ulandi.")

            # Initial payload
            g_raw = await asyncio.wait_for(g_ws.recv(), timeout=3.0)
            g_hud = json.loads(g_raw)
            assert g_hud["event"] == "HUD_UPDATE", "Glasses HUD_UPDATE kutilgan edi"
            print(f"✅ 2. Boshlang'ich HUD holati sinxronlandi: Reja={g_hud['currentStep']}, Qadam={g_hud['currentStepIndex']}/4")

            # Audio and Camera uplink from glasses
            pcm_chunk = b"\x00\x05" * 640
            timestamp = int(time.time() * 1000)
            audio_packet = b"\x01" + struct.pack(">q", timestamp) + pcm_chunk
            await g_ws.send(audio_packet)
            print(f"✅ 3. 16kHz Audio Frame (0x01) muvaffaqiyatli jo'natildi ({len(audio_packet)} bayt).")

            camera_packet = b"\x02" + struct.pack(">q", timestamp) + b"\xFF\xD8\xFF\xE0MockCameraFrame\xFF\xD9"
            await g_ws.send(camera_packet)
            print(f"✅ 4. Kamera Kadri (0x02) muvaffaqiyatli jo'natildi ({len(camera_packet)} bayt).")

            # Test Peek Mode
            print("\n🔍 5. Gaze-Activated Peek Mode sinovi:")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "TOGGLE_PEEK", "peekActive": False}))
            peek_hud = json.loads(await asyncio.wait_for(g_ws.recv(), timeout=3.0))
            assert peek_hud.get("peekActive") is False
            print("   👁️ Peek o'chirildi (Auditoriyaga qaralganda 100% shaffoflik)")

            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "TOGGLE_PEEK", "peekActive": True}))
            peek_hud_on = json.loads(await asyncio.wait_for(g_ws.recv(), timeout=3.0))
            assert peek_hud_on.get("peekActive") is True
            print("   👁️ Peek yoqildi (Nigoh ko'tarildi / sensor bosildi: HUD yorishdi)")

            # Test Student Context
            print("\n🔍 6. Talaba Kognitiv Kartochkasi (Student Context Chip) sinovi:")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "TOGGLE_STUDENT_CARD", "visible": True}))
            st_hud = json.loads(await asyncio.wait_for(g_ws.recv(), timeout=3.0))
            card = st_hud.get("studentCard")
            assert card is not None and "fullName" in card
            print(f"   👤 Talaba: {card['fullName']} ({card['group']}) | GPA: {card['gpa']}")
            print(f"   ⚠️ Zaif mavzu: {card['weakTopic']}")
            print(f"   💡 AI Savol Tavsiyasi: {card['recommendedQuestion']}")

            # Test Temple Touchpad Slide Navigation
            print("\n🔍 7. INMO Air 3 Touchpad / Ring Slayd Boshqaruvi:")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "NEXT_SLIDE"}))
            g_slide_hud = json.loads(await asyncio.wait_for(g_ws.recv(), timeout=3.0))
            assert g_slide_hud["currentStepIndex"] == 2, "Ko'zoynak slaydi 2-bo'lmadi"
            print(f"   🔄 Touchpad oldinga surilganda slayd o'zgardi: {g_slide_hud['currentStep']}")

            # Test Biofeedback Stress Guard & Acoustic Whisper
            print("\n🔍 8. Biofeedback Stress Guard & Akustik Whisper sinovi:")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "SIMULATE_STRESS", "strain": True}))

            # Glasses receives HUD update and 0x03 audio (in any arrival order)
            g_stress = None
            whisper_audio = None
            for _ in range(2):
                incoming = await asyncio.wait_for(g_ws.recv(), timeout=3.0)
                if isinstance(incoming, bytes):
                    whisper_audio = incoming
                elif isinstance(incoming, str):
                    g_stress = json.loads(incoming)

            assert g_stress is not None and g_stress["biofeedback"]["isVocalStrain"] is True, "Stress HUD olinmadi"
            assert whisper_audio is not None and whisper_audio[0] == 0x03, "0x03 Whisper audio olinmadi"
            print(f"   🛡️ Stress Guard faollashdi: WPM={g_stress['biofeedback']['wordsPerMinute']}, daraja={g_stress['biofeedback']['stressLevel']}")
            print(f"   🔊 Ko'zoynak karnayida 0x03 Whisper Audio Downlink qabul qilindi ({len(whisper_audio)-1} bayt)")

            # Test Spatial Heatmap
            print("\n🔍 9. Auditoriya Fazoviy Issiqlik Xaritasi (6 sektorli) sinovi:")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "CYCLE_HEATMAP", "variantIndex": 2}))
            heatmap_hud = json.loads(await asyncio.wait_for(g_ws.recv(), timeout=3.0))
            sectors = heatmap_hud.get("spatialHeatmap", {}).get("sectors", [])
            assert len(sectors) == 6
            print(f"   📍 Sektorlar soni: {len(sectors)}")
            for s in sectors:
                print(f"      - {s['nameUz']} ({s['code']}): {s['engagementScore']}% [{s['status']}]")

            # Test Spontaneous Q&A Knowledge Whisper
            print("\n🔍 10. Spontaneous Q&A Whisper sinovi (INMO Air 3 Touchpad Long-press):")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "REQUEST_QA_WHISPER", "topic": "B-Daraxtlar"}))
            g_qa_hud = None
            qa_audio = None
            for _ in range(2):
                inc = await asyncio.wait_for(g_ws.recv(), timeout=3.0)
                if isinstance(inc, bytes):
                    qa_audio = inc
                elif isinstance(inc, str):
                    g_qa_hud = json.loads(inc)
            assert g_qa_hud is not None and "Q&A" in g_qa_hud.get("alert", ""), "Q&A alert olinmadi"
            assert qa_audio is not None and qa_audio[0] == 0x03, "Q&A 0x03 whisper audio olinmadi"
            print(f"   💡 Ko'zoynak HUD da Q&A maslahati chiqdi: {g_qa_hud['alert']}")
            print(f"   🔊 Ko'zoynakka Q&A akustik chertish audio uzatildi: {len(qa_audio)-1} bayt")

            # Test Dismiss Alert
            print("\n🔍 11. Ogohlantirishni yopish (Dismiss Alert - Touchpad ikki marta bosish):")
            await g_ws.send(json.dumps({"event": "CONTROL_EVENT", "action": "DISMISS_ALERT"}))
            dismiss_hud = json.loads(await asyncio.wait_for(g_ws.recv(), timeout=3.0))
            assert dismiss_hud.get("alert") is None, "Alert yopilmadi"
            print("   ✅ Ogohlantirish muvaffaqiyatli yopildi (alert=None)")

        print("\n========================================================")
        print("🎉 BARCHA 11 TA INMO AIR 3 KO'ZOYNAK SINOVLARI MUVAFFAQIYATLI O'TDI!")
        print("========================================================\n")
        return True


# ==============================================================================
# MAIN ENTRYPOINT
# ==============================================================================
async def main():
    parser = argparse.ArgumentParser(description="RealTeach INMO Air 3 Smart Glasses Test Suite")
    parser.add_argument("--self-test", action="store_true", help="O'rnatilgan server va ko'zoynak mijozi orqali avtomat test")
    parser.add_argument("--server", action="store_true", help="Faqat Mock Gateway serverini ishga tushirish")
    parser.add_argument("--client", action="store_true", help="Faqat Ko'zoynak simulyatori")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"Server porti (standart: {DEFAULT_PORT})")
    args = parser.parse_args()

    if args.self_test or (not args.server and not args.client):
        server = MockGlassesGatewayServer(port=args.port)
        await server.start()
        try:
            tester = InmoGlassesTester(base_url=f"ws://127.0.0.1:{args.port}/glasses/stream")
            success = await tester.run_full_suite()
            if not success:
                sys.exit(1)
        finally:
            await server.stop()

    elif args.server:
        server = MockGlassesGatewayServer(port=args.port)
        await server.start()
        print("[SERVER] Server ishlamoqda. To'xtatish uchun Ctrl+C bosing...")
        try:
            while True:
                await asyncio.sleep(3600)
        except KeyboardInterrupt:
            await server.stop()

    elif args.client:
        tester = InmoGlassesTester(base_url=f"ws://127.0.0.1:{args.port}/glasses/stream")
        await tester.run_full_suite()


if __name__ == "__main__":
    asyncio.run(main())
