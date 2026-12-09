# Mimibot!~

Mimibot is a project that tries to bring your old plushies to new life by allow them to move around

In short, it's an RC car that is so flat, you can place most plushies on top of it to run around

(This project was originally made for just Mimikyu hence the name Mimibot :3)

DEMO VIDEO: https://www.youtube.com/watch?v=bowGjGGLlaE

## CADing (Thanks Hack Club Atlantis for helping me with this skill!~)

The CAD was done in about 2 days which I went through 2 iteration the first being too tall for me:

![alt text](image.png)

So I went back and redesign the entire thing again from scratch and this was what I finished with which I was WAYYY more satisfied with:

![alt text](image-2.png)

The exact measurement is a height of 30mm tall, 200mm long and can fit plushies of up to 180mm in diameter wide!~

UPDATE: Had to redesigned it again because my LiPo Battery charger came in the mail!~ So here's the newer version:
![alt text](image-3.png)

UPDATE UPDATE: After printing it out, there was like 15 problems so I had to remodel it again ;-;
![alt text](image-4.png)

This can be printed in any filament since it's modeled for indoors activities!~

NOTE: 
There's two different designs for this, one is for a powerbank(Mimibot) and the other is for charging (MimiBatt).
Just load the STEP file into any slicer and seperate the objects
For the tracks, they are in the tracks STEP file, you would need to print 42 copies and connect them using fillament!~

## Electronics

This car needs a few electronics

here's the BOM:

- TT motors - 2x (controlling both and left and right wheels)
- ESP32 c3 - 1x (brain of this machine, usually around 10-15 MYR/3-4 dollars)
- L9110s (dual channel H bridge for the motors)
- Wires - as many as you need mainly F2F wires are needed
- ~~HC05 - 1x (Bluetooth module, doesn't have to be HC05, HC04 works too although I find it a little bit more unstable.)~~ I HAVE LEARNED THAT THE ESP32C3 IS AMAZING AND HAS BLE TECHNOLOGY!!! so HC05 is not needed :3
That's the main parts but since then I got a shipment of batteries and chargers so if you want this project to be mobile, you would need an additional:
- Two resistors (from 10k ohm to 100k ohm, to be used as voltage divider)
- LiPo Battery (I'm currently using 2 600mAh connected in parallel)
- TP4056 (The battery charger)

## The Techy stuff

The motors should be connected to pins 3 and 2 for the first motor and pins 9 and 10 for the second, you can also change the variables RMOTOR_PIN, RMOTOR2_PIN, LMOTOR_PIN and LMOTOR2_PIN in the arduino sketch for different pin numbers!

The direct output (in the tp4056, it's labeled IN+) is connected to the resistors in which the middle is connected to pin 4 and the end is connected to the ground pin. This pin can also be changed using the variable CHARGE_SENSE_PIN!~

The connection uses BLE with the indentifiers:\
#define SERVICE_UUID        "4fafc201-1fb5-459e-8fcc-c5c9c331914b"\
and\
#define CHARACTERISTIC_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"\

with the website sending the signals:
- Left
- Right
- Reverse
- Forward
- Stop

K that's all!~ Cya!~