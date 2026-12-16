// 4-сабақ. Arduino IDE және виртуалды зертханамен танысу
// Blink: L жарықдиоды (13-пин) жарты секунд сайын жанып-сөнеді.
// Тапсырма: delay мәнін өзгертіп, «Начать моделирование» батырмасымен тексер.
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
