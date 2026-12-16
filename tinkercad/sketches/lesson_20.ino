// 20-сабақ. PIR қозғалыс сенсоры
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// PIR датчигі: Сигнал — D2, Питание — 5V, Земля — GND.
// Қозғалыс болса датчик HIGH береді → платадағы L шамы (13-пин) жанады.
// Симуляцияда датчикті басып, оның алдындағы нысанды жылжыт.
const int PIR = 2;
int count = 0;           // анықталған қозғалыстар саны
int lastState = LOW;

void setup() {
  pinMode(PIR, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int motion = digitalRead(PIR);
  digitalWrite(LED_BUILTIN, motion);
  if (motion == HIGH && lastState == LOW) {   // жаңа қозғалыс басталды
    count = count + 1;
    Serial.print("Motion detected! Count: ");
    Serial.println(count);
  }
  if (motion == LOW && lastState == HIGH) {
    Serial.println("No motion");
  }
  lastState = motion;
  delay(100);
}
