// 27-сабақ. Автоматты шлагбаум
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Ультрадыбыстық датчик (TRIG 6, ECHO 7) көлікті көреді,
// микросервопривод (9-пин) — шлагбаумның білігі.
// Көлік OPEN_CM-ден жақын болса, шлагбаум 90°-қа көтеріледі,
// көлік кеткеннен кейін WAIT_MS күтіп, қайта 0°-қа түседі.
#include <Servo.h>

const int TRIG = 6;
const int ECHO = 7;
const int SERVO_PIN = 9;
const int OPEN_CM = 30;          // осы қашықтықтан жақын — көлік бар
const unsigned long WAIT_MS = 2000;

Servo barrier;
bool isOpen = false;
unsigned long lastSeen = 0;

long readCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH);
  return t * 0.01723;            // микросекунд -> см (Tinkercad үлгісіндегі формула)
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  barrier.attach(SERVO_PIN);
  barrier.write(0);              // бастапқыда шлагбаум жабық
  Serial.begin(9600);
}

void loop() {
  long cm = readCm();
  if (cm > 0 && cm < OPEN_CM) {
    lastSeen = millis();
    if (!isOpen) {
      barrier.write(90);
      isOpen = true;
      Serial.println("Car detected -> OPEN");
    }
  } else if (isOpen && millis() - lastSeen > WAIT_MS) {
    barrier.write(0);
    isOpen = false;
    Serial.println("Road clear -> CLOSED");
  }
  Serial.print("Distance: ");
  Serial.print(cm);
  Serial.println(" cm");
  delay(200);
}
