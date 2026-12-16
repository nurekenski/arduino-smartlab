// 8-сабақ. Шартты операторлар: if, else
// Автоматты шам: потенциометр (A0) — «жарық деңгейі» датчигінің орнында.
// Мән 300-ден аз болса (қараңғы) — 13-пиндегі жарықдиод жанады.
// Потенциометрді бұрап, Serial Monitor-дағы мәнді бақыла.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  int light = analogRead(A0);   // 0–1023
  Serial.println(light);
  if (light < 300) {
    digitalWrite(13, HIGH);     // қараңғы — шамды жағу
  } else {
    digitalWrite(13, LOW);      // жарық — шамды сөндіру
  }
  delay(200);
}
