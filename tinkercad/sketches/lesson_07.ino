// 7-сабақ. Цифрлық сигналдар: HIGH және LOW
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Цифрлық сигналдың тек екі күйі бар: HIGH (5 В, 1) және LOW (0 В, 0).
// Кіріс: 2-пиндегі батырма (digitalRead). Шығыс: 13-пиндегі L жарықдиоды (digitalWrite).
// Батырманы бас та, Serial Monitor-дағы HIGH/LOW өзгерісін бақыла.
void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(2);     // HIGH немесе LOW
  digitalWrite(13, state);        // кірістегі күйді шығысқа беру
  if (state == HIGH) {
    Serial.println("HIGH (1) - 5 V");
  } else {
    Serial.println("LOW (0) - 0 V");
  }
  delay(300);
}
