// 17-сабақ. Фоторезистор және автоматты жарықтандыру
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Фоторезистор 10 кОм резистормен кернеу бөлгіш құрайды → A0.
// Жарықдиод — 9-пин. Қараңғы болса шам жанады, жарық болса сөнеді.
// Симуляцияда фоторезисторды басып, жарық деңгейін жылжытқышпен өзгерт.
const int SENSOR = A0;
const int LAMP = 9;
int threshold = 300;   // шекті мән: Serial Monitor-ға қарап өзің таңда

void setup() {
  pinMode(LAMP, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(SENSOR);   // 0–1023
  Serial.print("Light: ");
  Serial.print(light);
  if (light < threshold) {
    digitalWrite(LAMP, HIGH);       // қараңғы — шамды жағу
    Serial.println("  -> LAMP ON");
  } else {
    digitalWrite(LAMP, LOW);        // жарық — шамды сөндіру
    Serial.println("  -> LAMP OFF");
  }
  delay(300);
}
