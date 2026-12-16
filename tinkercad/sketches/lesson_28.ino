// 28-сабақ. Smart Home — Ақылды үй
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Фоторезистор (A0) — көшедегі жарық деңгейі; жарықдиод (9-пин, PWM) — үйдің шамы.
// Ақылды логика: қараңғы түскен сайын шам жарығырақ жанады (күндіз сөнеді),
// ал платадағы L шамы (13-пин) «түнгі режим» қосылғанын көрсетеді.
const int SENSOR = A0;
const int LAMP = 9;
const int DARK = 300;    // осыдан төмен — түн
const int BRIGHT = 700;  // осыдан жоғары — күн

void setup() {
  pinMode(LAMP, OUTPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(SENSOR);
  int level;
  if (light >= BRIGHT) {
    level = 0;                                  // күн — шам сөнді
  } else if (light <= DARK) {
    level = 255;                                // түн — толық жарық
  } else {
    level = map(light, BRIGHT, DARK, 0, 255);   // ымырт — біртіндеп
  }
  analogWrite(LAMP, level);
  digitalWrite(LED_BUILTIN, light <= DARK ? HIGH : LOW);

  Serial.print("Light: ");
  Serial.print(light);
  Serial.print("  Lamp: ");
  Serial.println(level);
  delay(300);
}
