// 11-сабақ. Бірнеше жарықдиодты басқару
// 5 жарықдиод: 12 — қызыл, 11 — қызғылт сары, 10 — сары, 9 — жасыл, 8 — көк.
// «Жүгіретін от»: пиндер массиві + for циклі.
// (Схемадағы ылғалдылық датчигі бұл сабақта қолданылмайды — 30-сабақта керек болады.)
int leds[] = {12, 11, 10, 9, 8};
int n = 5;

void setup() {
  for (int i = 0; i < n; i++) {
    pinMode(leds[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < n; i++) {        // алға
    digitalWrite(leds[i], HIGH);
    delay(150);
    digitalWrite(leds[i], LOW);
  }
  for (int i = n - 2; i > 0; i--) {    // кері
    digitalWrite(leds[i], HIGH);
    delay(150);
    digitalWrite(leds[i], LOW);
  }
}
