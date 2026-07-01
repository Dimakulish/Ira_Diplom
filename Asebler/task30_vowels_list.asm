; Завдання 30: Виведення англійських голосних літер в алфавітному порядку
; Стиль: Студент 4-го курсу

section .data
    vowels db 'a', 'e', 'i', 'o', 'u', 'y', 0xA
    v_len equ $ - vowels

section .text
    global _start

_start:
    ; Виводимо список голосних
    mov eax, 4
    mov ebx, 1
    mov ecx, vowels
    mov edx, v_len
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
