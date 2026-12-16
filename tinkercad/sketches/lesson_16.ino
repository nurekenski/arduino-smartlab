// 16-сабақ. Потенциометр және аналогтық сигналдар
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// Потенциометр (A0) 0–1023 мән береді. Бұл мән жарықдиодтың
// жыпылықтау жылдамдығын басқарады. map() — мәнді жаңа аралыққа ауыстырады.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  int value = analogRead(A0);                 // 0–1023
  int waitTime = map(value, 0, 1023, 50, 1000); // 50–1000 мс
  float voltage = value * 5.0 / 1023.0;       // кернеу, В
  Serial.print("A0 = ");
  Serial.print(value);
  Serial.print("  U = ");
  Serial.print(voltage);
  Serial.println(" V");
  digitalWrite(13, HIGH);
  delay(waitTime);
  digitalWrite(13, LOW);
  delay(waitTime);
}
