; Завдання 20: Виведення символів '@' та '#' в альтернативному порядку 15 разів
; Стиль: Студент 4-го курсу

section .data
    sym1 db '@'
    sym2 db '#'
    newline db 0xA

section .text
    global _start

_start:
    mov ecx, 15         ; Скільки разів виводити пару (або всього символів?)
                        ; Реалізуємо 15 символів всього (@#@#...)

print_loop:
    push ecx
    
    ; Перевіряємо чи ecx парний/непарний для чергування
    test ecx, 1
    jnz print_at        ; Якщо непарний (1, 3, 5...), виводимо '@'
    
    ; Виводимо '#'
    mov eax, 4
    mov ebx, 1
    mov ecx, sym2
    mov edx, 1
    int 0x80
    jmp next_step

print_at:
    ; Виводимо '@'
    mov eax, 4
    mov ebx, 1
    mov ecx, sym1
    mov edx, 1
    int 0x80

next_step:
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
