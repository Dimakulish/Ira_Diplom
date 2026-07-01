; Завдання 1: Виведення привітання на екран
; Стиль: Студент 4-го курсу

section .data
    greeting db 'Привіт! Вітаю з успішним виконанням завдання!', 0xA, 0
    len equ $ - greeting

section .text
    global _start

_start:
    ; Системний виклик sys_write (eax = 4)
    mov eax, 4          ; Номер системного виклику
    mov ebx, 1          ; Файловий дескриптор (stdout)
    mov ecx, greeting   ; Вказівник на рядок
    mov edx, len        ; Довжина рядка
    int 0x80            ; Переривання (виклик ядра)

    ; Системний виклик sys_exit (eax = 1)
    mov eax, 1          ; Номер системного виклику exit
    xor ebx, ebx        ; Код повернення 0
    int 0x80
