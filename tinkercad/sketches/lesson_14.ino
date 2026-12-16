// 14-сабақ. Arduino көмегімен бағдаршам жасау
// Бағдаршам (ҚР ЖЖҚ 5.1.2): қызыл → қызыл+сары → жасыл → сары.
// Пиндер: 12 — қызыл, 10 — сары, 9 — жасыл (11 және 8 бұл сабақта қолданылмайды).
// (Схемадағы ылғалдылық датчигі бұл сабақта қолданылмайды.)
int red = 12;
int yellow = 10;
int green = 9;

void setLights(int r, int y, int g) {
  digitalWrite(red, r);
  digitalWrite(yellow, y);
  digitalWrite(green, g);
}

void setup() {
  pinMode(red, OUTPUT);
  pinMode(yellow, OUTPUT);
  pinMode(green, OUTPUT);
}

void loop() {
  setLights(HIGH, LOW, LOW);   // қызыл
  delay(3000);
  setLights(HIGH, HIGH, LOW);  // қызыл + сары
  delay(1000);
  setLights(LOW, LOW, HIGH);   // жасыл
  delay(3000);
  setLights(LOW, HIGH, LOW);   // сары
  delay(1000);
}
