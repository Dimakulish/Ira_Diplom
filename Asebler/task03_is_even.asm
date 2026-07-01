; Завдання 3: Визначення, чи є задане число парним
; Стиль: Студент 4-го курсу

section .data
    number dd 14        ; Задане число (можна змінити для тесту)
    even_msg db 'Число є парним', 0xA, 0
    even_len equ $ - even_msg
    odd_msg db 'Число є непарним', 0xA, 0
    odd_len equ $ - odd_msg

section .text
    global _start

_start:
    mov eax, [number]   ; Завантажуємо число в регістр eax
    
    ; Перевірка на парність за допомогою апаратної інструкції test
    ; Якщо молодший біт = 0, то число парне
    test eax, 1
    jz is_even          ; Перейти, якщо результат 0 (Zero Flag встановлено)

    ; Якщо непарне
    mov eax, 4
    mov ebx, 1
    mov ecx, odd_msg
    mov edx, odd_len
    int 0x80
    jmp end_proc

is_even:
    ; Якщо парне
    mov eax, 4
    mov ebx, 1
    mov ecx, even_msg
    mov edx, even_len
    int 0x80

end_proc:
    mov eax, 1
    xor ebx, ebx
    int 0x80
