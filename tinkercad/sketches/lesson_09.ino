// 9-сабақ. Циклдік операторлар: for, while
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// 9-пиндегі жарықдиод (PWM).
// for циклі: жарықдиод 3 рет жыпылықтайды.
// while циклі: жарықтық 0-ден 255-ке дейін біртіндеп артады.
void setup() {
  Serial.begin(9600);
  pinMode(9, OUTPUT);
}

void loop() {
  for (int i = 1; i <= 3; i++) {      // 3 рет қайталау
    Serial.print("for: ");
    Serial.println(i);
    digitalWrite(9, HIGH);
    delay(200);
    digitalWrite(9, LOW);
    delay(200);
  }

  int brightness = 0;
  while (brightness <= 255) {         // шарт ақиқат болғанша
    analogWrite(9, brightness);
    brightness = brightness + 15;
    delay(60);
  }
  Serial.println("while: done");
  analogWrite(9, 0);
  delay(1000);
}
