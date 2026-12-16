// 1-сабақ. Arduino дегеніміз не?
// Blink: платадағы L жарықдиоды (13-пин) және оған жалғанған
// сыртқы жарықдиод 1 секунд сайын жанып-сөнеді.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // 13-пинді шығыс ретінде баптау
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH); // жарықдиодты жағу
  delay(1000);                     // 1000 мс = 1 секунд күту
  digitalWrite(LED_BUILTIN, LOW);  // жарықдиодты сөндіру
  delay(1000);                     // тағы 1 секунд күту
}
