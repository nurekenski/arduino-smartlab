// 15-сабақ. Батырма арқылы басқару
// Батырма 2-пинге жалғанған (тартқыш резисторы бар), жарықдиод — 13-пинде.
// Батырма басылып тұрғанда жарықдиод жанады.
int buttonState = 0;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  buttonState = digitalRead(2);   // HIGH — басылды, LOW — басылмаған
  if (buttonState == HIGH) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  Serial.println(buttonState);
  delay(50);
}
