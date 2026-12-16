// 29-сабақ. Smart Parking — Ақылды автотұрақ
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// HC-SR04: TRIG — 6-пин, ECHO — 7-пин. Индикатор — платадағы L шамы (13-пин).
// Көлік 30 см-ден жақын тұрса орын «бос емес» (L жанады), әйтпесе «бос».
// Симуляцияда сенсорды басып, нысанды (көлікті) жақындатып көр.
const int TRIG = 6;
const int ECHO = 7;
const int LIMIT_CM = 30;
bool occupied = false;

float distanceCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH);
  return t * 0.0343 / 2;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float d = distanceCm();
  bool nowOccupied = (d < LIMIT_CM);
  digitalWrite(LED_BUILTIN, nowOccupied ? HIGH : LOW);
  if (nowOccupied != occupied) {          // күй өзгерсе ғана хабарлаймыз
    occupied = nowOccupied;
    Serial.print(occupied ? "OCCUPIED" : "FREE");
    Serial.print("  (");
    Serial.print(d);
    Serial.println(" cm)");
  }
  delay(200);
}
