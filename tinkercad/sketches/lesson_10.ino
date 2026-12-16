// 10-сабақ. LED жарықдиодын бағдарламалау
// 9-пиндегі жарықдиод (220 Ом резистор арқылы).
// 1-бөлім: жыпылықтау. Период = 2·t, жиілік = 1000 / (2·t) Гц.
// 2-бөлім: analogWrite (PWM) арқылы жарықтықты өзгерту (0–255).
int t = 250;   // мс → 2 Гц

void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  for (int k = 0; k < 4; k++) {   // 4 рет жыпылықтау
    digitalWrite(9, HIGH);
    delay(t);
    digitalWrite(9, LOW);
    delay(t);
  }
  analogWrite(9, 30);    // күңгірт
  delay(700);
  analogWrite(9, 120);   // орташа
  delay(700);
  analogWrite(9, 255);   // толық жарық
  delay(700);
  analogWrite(9, 0);
  delay(500);
}
