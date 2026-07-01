; Завдання 25: Реалізація виведення символів 'A', 'B', 'C' в алфавітному порядку
; Стиль: Студент 4-го курсу

section .data
    abc db 'A', 'B', 'C', 0xA
    len equ $ - abc

section .text
    global _start

_start:
    ; Просто виводимо підготовлений рядок
    mov eax, 4
    mov ebx, 1
    mov ecx, abc
    mov edx, len
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
