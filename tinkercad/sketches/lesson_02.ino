// 2-сабақ. Arduino UNO платасының құрылымы
// Платаның үш бөлігін бір бағдарламада қолданамыз:
//  - цифрлық пин 13 (платадағы L жарықдиоды) — шығыс;
//  - аналогтық пин A0 (потенциометр) — кіріс;
//  - USB арқылы Serial байланыс — компьютерге дерек жіберу.
// Потенциометрді бұрап, «Монитор последовательного интерфейса»
// терезесінде A0 мәнін (0–1023) бақыла.

int sensorValue = 0;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);  // 13-пин — шығыс
  pinMode(A0, INPUT);            // A0 — аналогтық кіріс
  Serial.begin(9600);            // USB арқылы байланыс
}

void loop() {
  sensorValue = analogRead(A0);  // 0–1023 аралығындағы мән
  Serial.print("A0 = ");
  Serial.println(sensorValue);
  digitalWrite(LED_BUILTIN, HIGH);
  delay(250);
  digitalWrite(LED_BUILTIN, LOW);
  delay(250);
}
