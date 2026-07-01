; Завдання 21: Виведення числа 0x7F в двійковій системі числення
; Стиль: Студент 4-го курсу

section .data
    num db 0x7F         ; Число для виведення
    msg db 'Число 0x7F у двійковій системі: ', 0
    msg_len equ $ - msg
    newline db 0xA

section .bss
    bit_char resb 1     ; Буфер для одного символу '0' або '1'

section .text
    global _start

_start:
    ; Виводимо префікс
    mov eax, 4
    mov ebx, 1
    mov ecx, msg
    mov edx, msg_len
    int 0x80

    mov al, [num]       ; Завантажуємо число
    mov ecx, 8          ; 8 біт у байті

print_bits:
    push ecx            ; Зберігаємо лічильник
    push eax            ; Зберігаємо число
    
    ; Перевіряємо старший біт
    test al, 0x80       ; 1000 0000 у двійковій
    jnz bit_one         ; Якщо біт встановлено
    
    mov byte [bit_char], '0'
    jmp output_bit

bit_one:
    mov byte [bit_char], '1'

output_bit:
    mov eax, 4
    mov ebx, 1
    mov ecx, bit_char
    mov edx, 1
    int 0x80

    pop eax             ; Відновлюємо число
    shl al, 1           ; Зсуваємо вліво (наступний біт стає старшим)
    pop ecx             ; Відновлюємо лічильник
    loop print_bits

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
