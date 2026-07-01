; Завдання 5: Перевірка, чи є дві задані літери однаковими
; Стиль: Студент 4-го курсу

section .data
    char1 db 'A'
    char2 db 'A'
    match_msg db 'Літери однакові', 0xA, 0
    match_len equ $ - match_msg
    diff_msg db 'Літери різні', 0xA, 0
    diff_len equ $ - diff_msg

section .text
    global _start

_start:
    mov al, [char1]
    mov bl, [char2]
    
    cmp al, bl          ; Порівнюємо значення регістрів
    je same             ; Перейти, якщо рівні (Jump if Equal)

    ; Якщо різні
    mov eax, 4
    mov ebx, 1
    mov ecx, diff_msg
    mov edx, diff_len
    int 0x80
    jmp end_prog

same:
    ; Якщо однакові
    mov eax, 4
    mov ebx, 1
    mov ecx, match_msg
    mov edx, match_len
    int 0x80

end_prog:
    mov eax, 1
    xor ebx, ebx
    int 0x80
