; Завдання 8: Виведення числа 42 на екран
; Стиль: Студент 4-го курсу. Найпростіший варіант - вивести як рядок.

section .data
    number_str db '42', 0xA, 0
    len equ $ - number_str

section .text
    global _start

_start:
    ; Виводимо "42"
    mov eax, 4
    mov ebx, 1
    mov ecx, number_str
    mov edx, len
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
