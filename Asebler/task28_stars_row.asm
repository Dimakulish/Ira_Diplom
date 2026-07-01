; Завдання 28: Виведення у консоль символу '*' 20 разів у рядку
; Стиль: Студент 4-го курсу

section .data
    star db '*'
    newline db 0xA

section .text
    global _start

_start:
    mov ecx, 20         ; Лічильник

print_loop:
    push ecx
    
    ; Вивід '*'
    mov eax, 4
    mov ebx, 1
    mov ecx, star
    mov edx, 1
    int 0x80
    
    pop ecx
    loop print_loop

    ; Новий рядок
    mov eax, 4
    mov ebx, 1
    mov ecx, newline
    mov edx, 1
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
