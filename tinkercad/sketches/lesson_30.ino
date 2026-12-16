// 30-сабақ. Smart Greenhouse — Ақылды жылыжай
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Топырақ ылғалдылығы датчигі: қуаты A0-ден беріледі, мәні A1-ден оқылады.
// Жарықдиодтар: 12 — қызыл (құрғақ, дабыл), 11 — қызғылт сары, 10 — сары,
// 9 — жасыл (қалыпты), 8 — көк («су сорғысы қосулы» индикаторы).
// Датчикті басып, жылжытқышпен топырақтың ылғалдылығын өзгерт.
const int SENSOR_POWER = A0;
const int SENSOR = A1;
const int RED = 12, ORANGE = 11, YELLOW = 10, GREEN = 9, PUMP = 8;
const int DRY = 300;   // осыдан төмен — құрғақ, суару керек
const int WET = 700;   // осыдан жоғары — тым ылғалды

void allOff() {
  for (int p = 8; p <= 12; p++) digitalWrite(p, LOW);
}

void setup() {
  pinMode(SENSOR_POWER, OUTPUT);
  pinMode(SENSOR, INPUT);
  for (int p = 8; p <= 12; p++) pinMode(p, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(SENSOR_POWER, HIGH);   // датчикті тек өлшеу кезінде қосамыз
  delay(10);
  int moisture = analogRead(SENSOR);  // мән аз — құрғақ, мән көп — ылғалды
  digitalWrite(SENSOR_POWER, LOW);

  allOff();
  Serial.print("Moisture: ");
  Serial.print(moisture);
  if (moisture < DRY) {
    digitalWrite(RED, HIGH);          // дабыл
    digitalWrite(PUMP, HIGH);         // суару
    Serial.println("  DRY -> pump ON");
  } else if (moisture > WET) {
    digitalWrite(YELLOW, HIGH);
    Serial.println("  TOO WET -> pump OFF");
  } else {
    digitalWrite(GREEN, HIGH);
    Serial.println("  OK");
  }
  delay(500);
}
