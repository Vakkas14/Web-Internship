insert into public.categories(name) values ('Wearables'),('Audio'),('Cameras'),('Gaming'),('Computing'),('Phones') on conflict(name) do nothing;
insert into public.products(id,name,brand,category_id,price,count_in_stock,image_url,model_url,description)
values
('aec16908-432d-4ba2-81da-3ceef7770000','Tempo Watch','Forma',(select id from public.categories where name='Wearables'),179,10,'/watch.webp','/watch.glb','A brushed metal case, soft graphite strap and a high-contrast analog display with a vivid orange second hand.'),
('aec16908-432d-4ba2-81da-3ceef7770001','Moss Speaker','Forma',(select id from public.categories where name='Audio'),129,11,'/speaker.webp','/speaker.glb','A compact sage speaker with a dedicated tweeter, full bass driver and tactile volume dial.'),
('aec16908-432d-4ba2-81da-3ceef7770002','Frame 35','Forma',(select id from public.categories where name='Cameras'),349,12,'/camera.webp','/camera.glb','A pocket camera with a textured grip, precision lens ring and dedicated shutter controls.'),
('aec16908-432d-4ba2-81da-3ceef7770003','Arc Controller','Forma',(select id from public.categories where name='Gaming'),79,13,'/gamepad.webp','/gamepad.glb','A lavender wireless controller with two analog sticks and rounded grips for long play sessions.'),
('aec16908-432d-4ba2-81da-3ceef7770004','Pulse One','Forma',(select id from public.categories where name='Audio'),199,14,'/headphones.webp','/headphones.glb','Wireless over-ear headphones with active noise cancellation, soft cushions and up to 40 hours of battery life.'),
('aec16908-432d-4ba2-81da-3ceef7770005','Glide Mouse','Forma',(select id from public.categories where name='Computing'),59,15,'/mouse.webp','/mouse.glb','A compact wireless mouse with a sculpted shell and tactile scroll wheel.'),
('aec16908-432d-4ba2-81da-3ceef7770006','Slate Pro','Forma',(select id from public.categories where name='Phones'),699,16,'/phone.webp','/phone.glb','A slim ceramic finish, triple camera array and edge-to-edge display in a pocket-friendly design.'),
('aec16908-432d-4ba2-81da-3ceef7770007','Core Console','Forma',(select id from public.categories where name='Gaming'),399,17,'/console.webp','/console.glb','A vertical home gaming console with a compact footprint, optical drive and a quiet cooling system.')
on conflict(id) do nothing;
