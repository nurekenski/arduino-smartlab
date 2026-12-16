// 19-сабақ. HC-SR04 ультрадыбыстық сенсоры
// Serial Monitor-дағы хабарлар латын әрпімен: Tinkercad кириллицаны көрсетпейді.
// TRIG — 6-пин, ECHO — 7-пин.
// Сенсор 10 мкс импульс жібереді, қайтқан эхоның ұзақтығы (мкс) өлшенеді.
// Қашықтық (см) = уақыт × 0,0343 / 2 (дыбыс жылдамдығы ≈ 343 м/с, жол екі есе).
// Симуляцияда сенсорды басып, нысанды жылжытып көр.
const int TRIG = 6;
const int ECHO = 7;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);       // 10 мкс импульс
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long duration = pulseIn(ECHO, HIGH);   // эхо уақыты, мкс
  float distance = duration * 0.0343 / 2;  // см

  Serial.print("Qashyqtyq: ");
  Serial.print(distance);
  Serial.println(" cm");
  delay(200);
}
