; Завдання 6: Виведення повідомлення про велику кількість великих літер
; Стиль: Студент 4-го курсу

section .data
    message db 'В англійському алфавіті є 26 великих літер. Це чимало!', 0xA, 0
    len equ $ - message

section .text
    global _start

_start:
    ; Використовуємо стандартний sys_write
    mov eax, 4
    mov ebx, 1
    mov ecx, message
    mov edx, len
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
